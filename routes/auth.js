const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Login page
router.get('/login', (req, res) => {
  res.render('auth/login', { title: 'Login' });
});

// Register page
router.get('/register', (req, res) => {
  res.render('auth/register', { title: 'Register' });
});

// Register POST
router.post('/register', [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('licenseNumber').notEmpty().withMessage('License number is required'),
  body('dateOfBirth').isDate().withMessage('Please enter a valid date of birth')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/register', {
        title: 'Register',
        errors: errors.array(),
        formData: req.body
      });
    }

    const { firstName, lastName, email, password, phone, licenseNumber, dateOfBirth } = req.body;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error_msg', 'User with this email already exists');
      return res.render('auth/register', {
        title: 'Register',
        formData: req.body
      });
    }

    // Create new user
    const newUser = new User({
      firstName,
      lastName,
      email,
      password,
      phone,
      licenseNumber,
      dateOfBirth: new Date(dateOfBirth)
    });

    await newUser.save();
    req.flash('success_msg', 'Registration successful! Please login.');
    res.redirect('/auth/login');

  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error registering user');
    res.render('auth/register', {
      title: 'Register',
      formData: req.body
    });
  }
});

// Login POST
router.post('/login', [
  body('email').isEmail().withMessage('Please enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/login', {
        title: 'Login',
        errors: errors.array(),
        formData: req.body
      });
    }

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      req.flash('error_msg', 'Invalid email or password');
      return res.render('auth/login', {
        title: 'Login',
        formData: req.body
      });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      req.flash('error_msg', 'Invalid email or password');
      return res.render('auth/login', {
        title: 'Login',
        formData: req.body
      });
    }

    // Create session
    req.session.user = {
      id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role
    };

    req.flash('success_msg', `Welcome back, ${user.firstName}!`);
    res.redirect('/');

  } catch (error) {
    console.error(error);
    req.flash('error_msg', 'Error logging in');
    res.render('auth/login', {
      title: 'Login',
      formData: req.body
    });
  }
});

// Logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error(err);
    }
    res.redirect('/');
  });
});

module.exports = router;