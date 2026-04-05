// Import the models
const groupModel = require('../models/groupModel');
const userModel = require('../models/userModel');

exports.createGroup = async (req, res) => {
    try {
        const { id } = req.user;
        const { groupName, amount, contributionFrequency, payoutFrequency, description } = req.body;
        // Create the group data object
        const groupData = {
            groupName,
            amount,
            contributionFrequency,
            payoutFrequency,
            description
        }
        // Create an instance of the group
        const group = new groupModel(groupData);
        // Add the group owner's ID to the group
        group.groupOwnerId = id
        group.groupMembersId.push(id)
        group.totalMembers = group.groupMembersId.length

        // Save the changes to the database
        await group.save();

        // Send a success response
        res.status(201).json({
            message: 'Group created successfully',
            data: group
        })

    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
}

exports.getGroupById  = async (req, res) => {
    try {
        const { id } = req.params;
        const group = await groupModel.findById(id).populate('groupMembersId', 'fullName _id email')
        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            })
        }
        res.status(200).json({
            message: "Group gotten successfully",
            data: group
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};


exports.addGroupMembers = async (req, res) => {
    try {
        const { id } = req.user
        const groupId = req.params.id

        const group = await groupModel.findById(groupId);
        if (!group) {
            return res.status(404).json({
                message: "Group not found"
            })
        }

        if (group.groupMembersId.includes(id)){
            return res.status(400).json({
                message: 'member already exists'
            })
        }

        const updatedgroup = await groupModel.findByIdAndUpdate(groupId, { new: true });

        updatedgroup.groupMembersId.push(id)
        updatedgroup.totalMembers = updatedgroup.groupMembersId.length

        await updatedgroup.save();

        res.status(200).json({
            message: 'Group updated successfully'
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })
    }
};

exports.addBankDetails = async (req, res) => {
try {
    const { id } = req.user
    const groupId = req.params.id
    const { bankName, bankAccount } = req.body

    const group = await groupModel.findById(groupId);
    if (!group) {
        return res.status(404).json({
            message: "Group not found"
        })
    }

    if (group.groupOwnerId.toString() !== id) {
        return res.status(403).json({
            message: "Access Denied"
        })
    }

    const bankData = {
        bankName,
        bankAccount
    }

    const updateBank = await groupModel.findByIdAndUpdate(groupId, bankData, {new: true})
    res.status(200).json({
        message: 'Bank details updated successfully'
    })

} catch (error) {
     res.status(500).json({
            message: error.message
        })
}

}