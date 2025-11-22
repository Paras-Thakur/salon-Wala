const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const session = require('express-session');
const User = require('./models/User');
const Salon = require('./models/Salon');
const Appointment = require('./models/Appointment');

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB connection
const MONGODB_URI = 'mongodb+srv://newUser:newUser@cluster0.ugeqm.mongodb.net/salon-wala?retryWrites=true&w=majority&appName=Cluster0';

mongoose.connect(MONGODB_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Session configuration
app.use(session({
  secret: 'salon-wala-secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// Middleware to make session data available in all views
app.use((req, res, next) => {
  res.locals.session = req.session;
  if (req.session && req.session.userId) {
    res.locals.session.userEmail = req.session.userEmail || 'user@example.com';
  }
  next();
});

// Expose current path and user's appointment count for navbar
app.use(async (req, res, next) => {
  try {
    res.locals.currentPath = req.path;
    if (req.session && req.session.userId) {
      const count = await Appointment.countDocuments({ userId: req.session.userId });
      res.locals.appointmentCount = count;
    } else {
      res.locals.appointmentCount = 0;
    }
  } catch (e) {
    res.locals.appointmentCount = 0;
  }
  next();
});

// Routes
app.get('/', (req, res) => {
  res.render('home');
});

app.get('/about', (req, res) => {
  res.render('about');
});

app.get('/services', (req, res) => {
  res.render('services');
});

app.get('/contact', (req, res) => {
  res.render('contact');
});

app.get('/login', (req, res) => {
  const message = req.query.message;
  const redirect = req.query.redirect;
  res.render('login', { message, redirect });
});

app.get('/signup', (req, res) => {
  res.render('signup');
});

app.get('/book-appointment', (req, res) => {
  // If user is logged in, redirect to booking page
  if (req.session.userId) {
    return res.redirect('/booking');
  }
  // If not logged in, redirect to login
  res.redirect('/login');
});

app.get('/owner-dashboard', (req, res) => {
  if (!req.session.userId || req.session.userRole !== 'owner') {
    return res.redirect('/login');
  }
  res.render('owner-dashboard-enhanced', { session: req.session });
});
// Salon APIs
app.get('/api/salons', async (req, res) => {
  try {
    if (!req.session.userId || req.session.userRole !== 'owner') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const salons = await Salon.find({ ownerId: req.session.userId }).sort({ createdAt: -1 });
    res.json(salons.map(s => ({
      id: s._id,
      name: s.name,
      type: s.type,
      address: s.address,
      phone: s.phone,
      services: s.services,
      images: s.images
    })));
  } catch (err) {
    console.error('List salons error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.post('/api/salons', async (req, res) => {
  try {
    if (!req.session.userId || req.session.userRole !== 'owner') {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const { name, type, phone, email, hours, address, services, location } = req.body;
    if (!name || !type || !phone || !email || !hours || !address || !location || location.lat == null || location.lng == null) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const salon = new Salon({
      ownerId: req.session.userId,
      name,
      type,
      phone,
      email,
      hours,
      address,
      services: Array.isArray(services) ? services : [],
      location
    });
    await salon.save();
    res.status(201).json({ id: salon._id });
  } catch (err) {
    console.error('Create salon error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Salon Search API (by query or by lat/lng radius)
app.get('/api/search-salons', async (req, res) => {
  try {
    const { q, lat, lng, radiusKm } = req.query;
    let filter = {};
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { name: regex },
        { address: regex },
        { services: { $in: [regex] } }
      ];
    }
    // Simple bounding box around lat/lng if provided
    if (lat && lng) {
      const latNum = parseFloat(lat), lngNum = parseFloat(lng);
      if (!isNaN(latNum) && !isNaN(lngNum)) {
        const rKm = Math.max(0.5, Math.min(50, parseFloat(radiusKm) || 10));
        const latDelta = rKm / 111; // ~111 km per degree latitude
        const lngDelta = rKm / (111 * Math.max(0.1, Math.cos(latNum * Math.PI / 180)));
        filter['location.lat'] = { $gte: latNum - latDelta, $lte: latNum + latDelta };
        filter['location.lng'] = { $gte: lngNum - lngDelta, $lte: lngNum + lngDelta };
      }
    }
    const salons = await Salon.find(filter).limit(50).sort({ createdAt: -1 });

    // Generate ~20 fake salons for demo purposes when searching
    function generateFakeSalons(baseCount, baseLat, baseLng) {
      const names = ['Glamour Studio', 'Urban Cuts', 'Bliss Beauty', 'Chic & Shine', 'Velvet Touch', 'StyleCraft', 'Royal Trims', 'Mirror Magic', 'Curl Couture', 'Lush Lounge'];
      const possibleServices = ['Haircut', 'Beard Trim', 'Facial', 'Hair Color', 'Blow Dry', 'Makeup', 'Spa', 'Manicure', 'Pedicure', 'Threading'];
      const types = ['men', 'women', 'unisex'];
      const fakes = [];
      const count = Math.max(1, baseCount || 20);
      for (let i = 0; i < count; i++) {
        const name = names[(i + Math.floor(Math.random() * names.length)) % names.length] + ' #' + (i + 1);
        const type = types[i % types.length];
        const svcCount = 3 + Math.floor(Math.random() * 4);
        const services = Array.from({ length: svcCount }, (_, k) => possibleServices[(i + k) % possibleServices.length]);
        const jitterLat = (baseLat != null ? Number(baseLat) : 0) + (Math.random() - 0.5) * 0.1;
        const jitterLng = (baseLng != null ? Number(baseLng) : 0) + (Math.random() - 0.5) * 0.1;
        fakes.push({
          _id: `fake-${Date.now()}-${i}`,
          ownerId: null,
          name,
          type,
          phone: '+1 (555) ' + String(1000000 + Math.floor(Math.random() * 8999999)).slice(0, 7).replace(/(\d{3})(\d{4})/, '$1-$2'),
          email: `info${i}@example.com`,
          hours: 'Mon-Sun 9:00 AM - 8:00 PM',
          address: q ? `${q} Central Area, Block ${String.fromCharCode(65 + (i % 6))}` : 'Downtown',
          services,
          location: { lat: jitterLat, lng: jitterLng },
          images: ['/images/1.png', '/images/3.png', '/images/4.png']
        });
      }
      return fakes;
    }

    const fakeSalons = generateFakeSalons(20, lat ? parseFloat(lat) : null, lng ? parseFloat(lng) : null);
    res.json([ ...salons, ...fakeSalons ]);
  } catch (err) {
    console.error('Search salons error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Appointment APIs
app.post('/api/appointments', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
    const { salonId, services, date, time } = req.body;
    if (!salonId || !services || !Array.isArray(services) || services.length === 0 || !date || !time) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const appt = new Appointment({ salonId, userId: req.session.userId, services, date, time, status: 'pending' });
    await appt.save();
    res.status(201).json({ id: appt._id });
  } catch (err) {
    console.error('Create appointment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// List user's appointments
app.get('/api/appointments/my', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
    const appts = await Appointment.find({ userId: req.session.userId }).populate('salonId').sort({ createdAt: -1 });
    res.json(appts);
  } catch (err) {
    console.error('List my appointments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Owner: list appointments for their salons
app.get('/api/appointments/owner', async (req, res) => {
  try {
    if (!req.session.userId || req.session.userRole !== 'owner') return res.status(401).json({ error: 'Unauthorized' });
    const ownerSalons = await Salon.find({ ownerId: req.session.userId }).select('_id');
    const salonIds = ownerSalons.map(s => s._id);
    const appts = await Appointment.find({ salonId: { $in: salonIds } }).populate('salonId userId').sort({ createdAt: -1 });
    res.json(appts);
  } catch (err) {
    console.error('Owner appointments error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// Approve/Cancel appointment (owner)
app.post('/api/appointments/:id/status', async (req, res) => {
  try {
    if (!req.session.userId || req.session.userRole !== 'owner') return res.status(401).json({ error: 'Unauthorized' });
    const { status } = req.body;
    if (!['approved', 'canceled'].includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const appt = await Appointment.findById(req.params.id).populate('salonId');
    if (!appt) return res.status(404).json({ error: 'Not found' });
    if (String(appt.salonId.ownerId) !== String(req.session.userId)) return res.status(403).json({ error: 'Forbidden' });
    appt.status = status;
    await appt.save();
    res.json({ ok: true });
  } catch (err) {
    console.error('Update appointment status error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// User cancel (only if pending)
app.post('/api/appointments/:id/cancel', async (req, res) => {
  try {
    if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ error: 'Not found' });
    if (String(appt.userId) !== String(req.session.userId)) return res.status(403).json({ error: 'Forbidden' });
    if (appt.status !== 'pending') return res.status(400).json({ error: 'Only pending appointments can be canceled' });
    appt.status = 'canceled';
    await appt.save();
    res.json({ ok: true });
  } catch (err) {
    console.error('User cancel appointment error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


app.get('/booking', (req, res) => {
  // Check if user is logged in
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  const message = req.query.message;
  const error = req.query.error;
  res.render('booking', { message, error });
});

app.get('/salon-booking', (req, res) => {
  // Check if user is logged in
  if (!req.session.userId) {
    return res.redirect('/login?redirect=/salon-booking');
  }
  res.render('salon-booking');
});

// Salons results page
app.get('/salons-results', async (req, res) => {
  // Check if user is logged in
  if (!req.session.userId) {
    return res.redirect('/login?redirect=/salons-results');
  }
  
  try {
    const { q, lat, lng, radiusKm } = req.query;
    let filter = {};
    if (q) {
      const regex = new RegExp(q, 'i');
      filter.$or = [
        { name: regex },
        { address: regex },
        { services: { $in: [regex] } }
      ];
    }
    if (lat && lng) {
      const latNum = parseFloat(lat), lngNum = parseFloat(lng);
      if (!isNaN(latNum) && !isNaN(lngNum)) {
        const rKm = Math.max(0.5, Math.min(50, parseFloat(radiusKm) || 10));
        const latDelta = rKm / 111;
        const lngDelta = rKm / (111 * Math.max(0.1, Math.cos(latNum * Math.PI / 180)));
        filter['location.lat'] = { $gte: latNum - latDelta, $lte: latNum + latDelta };
        filter['location.lng'] = { $gte: lngNum - lngDelta, $lte: lngNum + lngDelta };
      }
    }
    const salons = await Salon.find(filter).limit(50).sort({ createdAt: -1 });

    // Reuse fake generator from API route scope if present, else define a local one
    function generateFakeSalons(baseCount, baseLat, baseLng) {
      const names = ['Glamour Studio', 'Urban Cuts', 'Bliss Beauty', 'Chic & Shine', 'Velvet Touch', 'StyleCraft', 'Royal Trims', 'Mirror Magic', 'Curl Couture', 'Lush Lounge'];
      const possibleServices = ['Haircut', 'Beard Trim', 'Facial', 'Hair Color', 'Blow Dry', 'Makeup', 'Spa', 'Manicure', 'Pedicure', 'Threading'];
      const types = ['men', 'women', 'unisex'];
      const fakes = [];
      const count = Math.max(1, baseCount || 20);
      for (let i = 0; i < count; i++) {
        const name = names[(i + Math.floor(Math.random() * names.length)) % names.length] + ' #' + (i + 1);
        const type = types[i % types.length];
        const svcCount = 3 + Math.floor(Math.random() * 4);
        const services = Array.from({ length: svcCount }, (_, k) => possibleServices[(i + k) % possibleServices.length]);
        const jitterLat = (lat ? parseFloat(lat) : 0) + (Math.random() - 0.5) * 0.1;
        const jitterLng = (lng ? parseFloat(lng) : 0) + (Math.random() - 0.5) * 0.1;
        fakes.push({
          _id: `fake-${Date.now()}-${i}`,
          ownerId: null,
          name,
          type,
          phone: '+1 (555) ' + String(1000000 + Math.floor(Math.random() * 8999999)).slice(0, 7).replace(/(\d{3})(\d{4})/, '$1-$2'),
          email: `info${i}@example.com`,
          hours: 'Mon-Sun 9:00 AM - 8:00 PM',
          address: q ? `${q} Central Area, Block ${String.fromCharCode(65 + (i % 6))}` : 'Downtown',
          services,
          location: { lat: jitterLat, lng: jitterLng },
          images: ['/images/1.png', '/images/3.png', '/images/4.png']
        });
      }
      return fakes;
    }

    const fakeSalons = generateFakeSalons(20, lat ? parseFloat(lat) : null, lng ? parseFloat(lng) : null);
    res.render('salons-results', { salons: [ ...salons, ...fakeSalons ], query: { q, lat, lng } });
  } catch (err) {
    console.error('Render salons results error:', err);
    res.render('salons-results', { salons: [], query: {} });
  }
});

// Salon details page
app.get('/salons/:id/book', async (req, res) => {
  try {
    const salon = await Salon.findById(req.params.id);
    if (!salon) return res.status(404).send('Salon not found');
    const { services, date, time } = req.query;
    res.render('salon-details', { salon, user: req.session.user || null, prefill: { services, date, time } });
  } catch (e) {
    console.error('Load salon details page error:', e);
    res.status(500).send('Could not load salon details page');
  }
});

app.post('/find-salons', (req, res) => {
  // Check if user is logged in
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  
  const { location, services, date, time } = req.body;
  
  // Validate required fields
  if (!location || !services || !date || !time) {
    return res.redirect('/booking?error=Please fill in all required fields');
  }
  
  // Handle multiple services (services comes as array)
  const selectedServices = Array.isArray(services) ? services : [services];
  
  // For now, just redirect back to booking page with a success message
  // In a real app, this would search for salons and show results
  const servicesList = selectedServices.join(', ');
  res.redirect(`/booking?message=Searching for salons in ${location} for ${servicesList} on ${date} at ${time}. Feature coming soon!`);
});

// Authentication Routes
app.post('/signup', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.render('signup', { 
        error: 'User with this email already exists',
        formData: req.body 
      });
    }
    
    // Create new user
    const user = new User({
      name,
      email,
      password,
      role: role || 'user'
    });
    
    await user.save();
    
    // Redirect to login page with success message
    res.redirect('/login?message=Account created successfully! Please login.');
    
  } catch (error) {
    console.error('Signup error:', error);
    res.render('signup', { 
      error: 'An error occurred during signup. Please try again.',
      formData: req.body 
    });
  }
});

app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.render('login', { 
        error: 'Invalid email or password',
        formData: req.body 
      });
    }
    
    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.render('login', { 
        error: 'Invalid email or password',
        formData: req.body 
      });
    }
    
    // Set session
    req.session.userId = user._id;
    req.session.userRole = user.role;
    req.session.userName = user.name;
    req.session.userEmail = user.email;
    
    // Redirect based on role or redirect parameter
    const redirectTo = req.query.redirect || req.body.redirect;
    if (user.role === 'owner') {
      res.redirect('/owner-dashboard');
    } else if (redirectTo) {
      res.redirect(redirectTo);
    } else {
      res.redirect('/');
    }
    
  } catch (error) {
    console.error('Login error:', error);
    res.render('login', { 
      error: 'An error occurred during login. Please try again.',
      formData: req.body 
    });
  }
});

// Logout route
app.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
    }
    res.redirect('/');
  });
});

// Profile/Change Password route
app.get('/profile', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  res.render('profile', { session: req.session });
});

// Handle password change
app.post('/change-password', async (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }

  const { currentPassword, newPassword, confirmPassword } = req.body;

  try {
    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      return res.render('profile', { 
        session: req.session, 
        error: 'All fields are required' 
      });
    }

    if (newPassword !== confirmPassword) {
      return res.render('profile', { 
        session: req.session, 
        error: 'New passwords do not match' 
      });
    }

    if (newPassword.length < 6) {
      return res.render('profile', { 
        session: req.session, 
        error: 'New password must be at least 6 characters' 
      });
    }

    // Get user and verify current password
    const user = await User.findById(req.session.userId);
    if (!user) {
      return res.redirect('/logout');
    }

    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.render('profile', { 
        session: req.session, 
        error: 'Current password is incorrect' 
      });
    }

    // Update password
    user.password = newPassword;
    await user.save();

    res.render('profile', { 
      session: req.session, 
      success: 'Password changed successfully!' 
    });

  } catch (error) {
    console.error('Error changing password:', error);
    res.render('profile', { 
      session: req.session, 
      error: 'An error occurred. Please try again.' 
    });
  }
});

// My Appointments page
app.get('/my-appointments', (req, res) => {
  if (!req.session.userId) {
    return res.redirect('/login');
  }
  res.render('my-appointments', { session: req.session });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
