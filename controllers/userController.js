// Import Model
const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');
const sendMail = require('../utils/nodemailer');
const otpGenerator = require('otp-generator');
const { signUpTemplate, resetPasswordTemplate, resetPasswordSuccessfulTemplate } = require('../utils/emailTemplates');
const jwt = require('jsonwebtoken')

// Getting 4 digits OTP using Pure Javascript
// const OTP = Math.floor(Math.random()* 1E4).toString().padEnd(4, `${Math.floor(Math.random()*10)}`)
// console.log(OTP)


// Onboarding Controllers

exports.signUp = async (req, res) => {
    try {
        const { fullName, password, phoneNumber, email, confirmPassword } = req.body;

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: 'Passwords do not match'
            });
        }

        const emailExists = await userModel.findOne({ email: email })
        if (emailExists) {
            return res.status(400).json({
                message: `User with email: ${email} already exists`
            })
        }

        const OTP = otpGenerator.generate(4, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false });

        const expiresAt = new Date(Date.now() + 10 * 60000);

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // Create the user to the database
        const user = await userModel.create({
            fullName,
            email,
            phoneNumber: `+234${phoneNumber}`,
            otp: OTP,
            password: hashedPassword,
            otpExpiresAt: expiresAt
        });

        const emailOptions = {
            email: user.email,
            subject: 'Welcome to The Curve Africa',
            html: signUpTemplate(user.fullName, OTP)
        }

        await sendMail(emailOptions);

        // Create the response data
        const data = {
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
        }
        // send a success response
        res.status(201).json({
            message: 'User created successfully',
            data
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.verifyEmail = async (req, res) => {
    try {
        // Extract the email and OTP from the request body
        const { email, otp } = req.body;
        // Find the user trying to verify
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        if (new Date() > user.otpExpiresAt || user.otp != otp) {
            return res.status(400).json({
                message: 'Invalid OTP'
            })
        }

        // Verify the user and delete the OTP
        user.isVerified = true;
        user.otp = null
        user.otpExpiresAt = null

        await user.save()

        // Send a success response
        res.status(200).json({
            message: 'User verified successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.resendOTP = async (req, res) => {
    try {
        const { email } = req.body;
        // Find the user trying to verify
        const user = await userModel.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }

        const OTP = otpGenerator.generate(4, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false });

        const expiresAt = new Date(Date.now() + 10 * 60000);

        user.otp = OTP;
        user.otpExpiresAt = expiresAt;

        const emailOptions = {
            email: user.email,
            subject: 'New OTP confirmation',
            html: signUpTemplate(user.fullName, OTP)
        }

        await sendMail(emailOptions);

        // Save the changes to the database
        await user.save()

        // Send a success response
        res.status(200).json({
            message: 'OTP sent successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body
        // Find the user trying to verify
        const user = await userModel.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        // Check if the user is verified
        if (user.isVerified == false) {
            return res.status(404).json({
                message: 'Please verify your email'
            })
        }

        // Verify if the password is correct
        const passwordCorrect = await bcrypt.compare(password, user.password);

        if (!passwordCorrect) {
            return res.status(400).json({
                message: 'Invalid credentials'
            })
        }
        // Generate a token for the user
        const token = await jwt.sign({ id: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '30 mins' });

        // Send a success response
        res.status(200).json({
            message: 'Login successfully',
            token
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.forgotPassword = async (req, res) => {
    try {
        // Extrcat the email from the request body
        const { email } = req.body;
        // Find the User in the database
        const user = await userModel.findOne({ email: email.toLowerCase() });
        // Check if user is not found
        if (user === null) {
            return res.status(404).json({
                message: "User not found"
            })
        }
        // Check if user is not verified
        if (user.isVerified == false) {
            return res.status(400).json({
                message: "Please verify your email to continue"
            })
        }

        // Generate OTP and Expiry time
        const OTP = otpGenerator.generate(4, { upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false });

        const expiresAt = new Date(Date.now() + 10 * 60000);

        const emailData = {
            name: user.fullName,
            otp: OTP
        }

        // Send the OTP to the User
        const emailOptions = {
            email: user.email,
            subject: 'Reset Password OTP',
            html: resetPasswordTemplate(emailData)
            // html: resetPasswordTemplate({ name: user.fullName, otp: OTP})
        }

        await sendMail(emailOptions);

        user.otp = OTP;
        user.otpExpiresAt = expiresAt;

        await user.save();

        // Send a success response
        res.status(200).json({
            message: 'Please check your email for password OTP'
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.verifyResetOTP = async (req, res) => {
    try {
        // Extract the email and OTP from the request body
        const { email, otp } = req.body;
        // Find the user trying to verify
        const user = await userModel.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        if (new Date() > user.otpExpiresAt || user.otp != otp) {
            return res.status(400).json({
                message: 'Invalid OTP'
            })
        }

        // Verify the user and delete the OTP
        user.otp = null
        user.otpExpiresAt = null

        await user.save()

        // Send a success response
        res.status(200).json({
            message: 'User verified successfully'
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.resetPassword = async (req, res) => {
    try {
        const { email, password, confirmPassword } = req.body;
        // Find the user trying to verify
        const user = await userModel.findOne({ email: email.toLowerCase() })
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        // Check confirm password
        if (password !== confirmPassword) {
            return res.status(400).json({
                message: 'Password does not match'
            })
        }
        // Encrypt the new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        // Update the user's password with the new password
        user.password = hashedPassword;
        // Save th changes to the database
        await user.save();

        // Send the OTP to the User
        const emailOptions = {
            email: user.email,
            subject: 'Password Reset Successful',
            html: resetPasswordSuccessfulTemplate(user.fullName)
            // html: resetPasswordTemplate({ name: user.fullName, otp: OTP})
        }
        // Send the email to the user
        await sendMail(emailOptions);

        // Send a success response
        res.status(200).json({
            message: 'Password reset successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}









// CRUD Operations for User

exports.allUsers = async (req, res) => {
    try {
        const users = await userModel.find();
        res.status(200).json({
            message: 'All users',
            data: users
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.oneUser = async (req, res) => {
    try {
        const { id } = req.params
        const user = await userModel.findById(id)
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        res.status(200).json({
            message: 'User found',
            data: user
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params
        const { fullName, password, phoneNumber, email } = req.body;

        const updatedData = {
            fullName,
            email,
            phoneNumber,
            password
        }
        const updatedUser = await userModel.findByIdAndUpdate(id, updatedData, { new: true })

        if (!updatedUser) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        res.status(200).json({
            message: 'User updated successfuly',
            data: updatedUser
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params
        const user = await userModel.findByIdAndDelete(id)
        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            })
        }
        res.status(200).json({
            message: 'User deleted successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}


