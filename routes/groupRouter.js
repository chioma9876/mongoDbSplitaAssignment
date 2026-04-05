const { createGroup, getGroupById, addGroupMembers, addBankDetails } = require('../controllers/groupController');
const { authenticate } = require('../middlewares/authentication');

const router = require('express').Router();

router.post('/createGroup', authenticate, createGroup);
router.get('/group/:id', authenticate, getGroupById);
router.patch('/update/:id', authenticate, addGroupMembers);
router.patch('/updateBank/:id', authenticate, addBankDetails);

module.exports = router

// .populate('groupOwnerId', 'fullName email').populate('groupMembersId', 'fullName email');