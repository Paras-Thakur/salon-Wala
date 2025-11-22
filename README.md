# SalonEase - Beautiful Salon Homepage

A modern, responsive salon homepage built with Express.js, EJS templating, and custom CSS. Features a beautiful design with smooth animations and mobile-friendly layout.

## Features

- 🎨 **Modern Design**: Clean, professional layout with soft pink color scheme
- 📱 **Responsive**: Fully responsive design that works on all devices
- ⚡ **Fast Loading**: Optimized for performance with smooth animations
- 🎯 **User-Friendly**: Easy navigation and clear call-to-action buttons
- 🔧 **Customizable**: Easy to modify colors, content, and styling

## Sections

1. **Header/Navbar**: Fixed navigation with logo, site name, and menu items
2. **Hero Section**: Full-screen banner with compelling headline and CTA
3. **Gallery**: Showcase of salon images with hover effects
4. **Client Testimonials**: Customer reviews with profile images
5. **Services**: Service cards with icons and descriptions
6. **Footer**: Contact information and social media links

## Color Palette

- **Primary**: #f28ab2 (soft pink)
- **Secondary**: #333 (dark gray)
- **Background**: #fdfdfd (white)
- **Accent**: #ffd6e0 (pastel pink)

## Installation

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Server**:
   ```bash
   npm start
   ```

3. **Development Mode**:
   ```bash
   npm run dev
   ```

4. **Access the Website**:
   Open your browser and go to `http://localhost:3000`

## Project Structure

```
salon-ease/
├── app.js                 # Express server
├── package.json           # Dependencies and scripts
├── views/
│   ├── home.ejs          # Main homepage
│   └── partials/
│       ├── navbar.ejs    # Navigation component
│       └── footer.ejs    # Footer component
├── public/
│   ├── css/
│   │   └── home.css      # Main stylesheet
│   ├── js/
│   │   └── main.js       # JavaScript functionality
│   └── images/
│       ├── salon/        # Salon images
│       └── clients/       # Client images
└── README.md
```

## Adding Images

To add your own images:

1. **Logo**: Place your logo as `public/images/logo.png`
2. **Hero Background**: Add hero background as `public/images/salon/hero-bg.jpg`
3. **Gallery Images**: Add salon images to `public/images/salon/` (salon-1.jpg, salon-2.jpg, etc.)
4. **Client Images**: Add client photos to `public/images/clients/` (client-1.jpg, client-2.jpg, etc.)

## Customization

### Colors
Edit the CSS variables in `public/css/home.css`:
```css
:root {
    --primary-color: #f28ab2;
    --secondary-color: #333;
    --background-color: #fdfdfd;
    --accent-color: #ffd6e0;
}
```

### Content
- Update text content in `views/home.ejs`
- Modify service descriptions and client testimonials
- Change contact information in `views/partials/footer.ejs`

### Styling
- Modify animations and hover effects in `public/css/home.css`
- Adjust responsive breakpoints for different screen sizes
- Customize button styles and gradients

## Technologies Used

- **Backend**: Express.js
- **Templating**: EJS
- **Styling**: Custom CSS with Poppins font
- **Icons**: Font Awesome
- **Animations**: CSS transitions and JavaScript

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT License - feel free to use this project for your salon website!

## Support

For questions or customization help, please refer to the code comments or create an issue in the repository.
