const { signUp, allUsers, oneUser, updateUser, deleteUser, verifyEmail, resendOTP, login, verifyResetOTP, resetPassword, forgotPassword } = require('../controllers/userController');
const { authenticate } = require('../middlewares/authentication');

const router = require('express').Router();

router.post('/register', signUp);

router.get('/allusers', authenticate, allUsers);

router.get('/user/:id', oneUser);

router.patch('/user/:id', updateUser);

router.delete('/user/:id', deleteUser);

router.post('/verify', verifyEmail)

router.post('/resend-otp', resendOTP)

router.post('/login', login);

router.post('/forgot-password', forgotPassword);
router.post('/verify-reset', verifyResetOTP);
router.post('/reset-password', resetPassword);



module.exports = router
