const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();

const generateToken = (user)=> {
  return jwt.sign({
      _id: user._id,
      username: user.username
    }, process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
};

router.post('/register',async(req, res)=> {
  try {
    const {username,email,password} =req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ message:'all fields are required'});
    }

    const foundUser = await User.findOne({email});
    if (foundUser) {
      return res.status(400).json({message:'email already in use'});
    }

    const newUser = new User({username, email, password});
    await newUser.save();

    const token = generateToken(newUser);

    res.status(201).json({token,user:{
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email
      }
    });
  } catch (err){
    res.status(500).json({message:'server error'});
  }
});

router.post('/login', async(req, res)=> {
  try {
    const {email, password} =req.body;

    if (!email || !password) {
      return res.status(400).json({message:'email and password are required'});
    }

    const user = await User.findOne({email});
    if (!user) {
      return res.status(400).json({ message: 'incorrect email or password' });
    }

    const isMatch = await user.isCorrectPassword(password);
    if (!isMatch) {
      return res.status(400).json({message:'incorrect email or password'});
    }

    const token = generateToken(user);

    res.status(200).json({token,user:{
        _id: user._id,
        username: user.username,
        email: user.email
      }
    });
  } catch (err) {
    res.status(500).json({message:'server error'});
  }
});

module.exports = router;