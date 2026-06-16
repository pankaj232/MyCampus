const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, department, year } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'Email already registered' });
  }

  const user = await User.create({ name, email, password, department, year });
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      department: user.department,
      year: user.year,
      role: user.role,
      accountBalance: user.accountBalance,
      token,
    },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = generateToken(user._id);

  res.json({
    success: true,
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      department: user.department,
      year: user.year,
      role: user.role,
      accountBalance: user.accountBalance,
      token,
    },
  });
});

const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, department, year } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { name, department, year },
    { new: true, runValidators: true }
  );

  res.json({ success: true, data: user });
});

const withdraw = asyncHandler(async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount < 1) {
    return res.status(400).json({ success: false, message: 'Valid withdrawal amount is required' });
  }

  const user = await User.findById(req.user._id);

  if (user.accountBalance < amount) {
    return res.status(400).json({ success: false, message: 'Insufficient account balance' });
  }

  user.accountBalance -= amount;
  await user.save();

  res.json({
    success: true,
    message: `₹${amount} withdrawn successfully`,
    data: user,
  });
});

module.exports = { register, login, getProfile, updateProfile, withdraw };
