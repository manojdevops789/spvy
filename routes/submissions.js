const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const fallbackStorage = require('../storage/fallback');

// Check if MongoDB is connected
const isMongoConnected = () => {
  return mongoose.connection.readyState === 1;
};

// GET all submissions (with pagination and filtering)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const status = req.query.status;
    const search = req.query.search;
    
    if (isMongoConnected()) {
      // Use MongoDB
      const skip = (page - 1) * limit;
      
      // Build filter object
      const filter = {};
      if (status && status !== 'all') {
        filter.status = status;
      }
      if (search) {
        filter.$or = [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { institution: { $regex: search, $options: 'i' } }
        ];
      }
      
      const submissions = await Submission.find(filter)
        .sort({ submissionDate: -1 })
        .skip(skip)
        .limit(limit)
        .select('-__v');
      
      const total = await Submission.countDocuments(filter);
      
      res.json({
        submissions,
        pagination: {
          current: page,
          pages: Math.ceil(total / limit),
          total,
          limit
        }
      });
    } else {
      // Use fallback storage
      const filter = {};
      if (status && status !== 'all') {
        filter.status = status;
      }
      if (search) {
        filter.$or = [
          { fullName: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } },
          { institution: { $regex: search, $options: 'i' } }
        ];
      }
      
      const result = await fallbackStorage.findSubmissions(filter, { page, limit });
      res.json(result);
    }
  } catch (error) {
    console.error('Error fetching submissions:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
});

// GET single submission by ID
router.get('/:id', async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    res.json(submission);
  } catch (error) {
    console.error('Error fetching submission:', error);
    res.status(500).json({ error: 'Failed to fetch submission' });
  }
});

// POST create new submission
router.post('/', async (req, res) => {
  try {
    if (isMongoConnected()) {
      // Use MongoDB
      // Check if email already exists
      const existingSubmission = await Submission.findOne({ email: req.body.email });
      if (existingSubmission) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      
      const submission = new Submission(req.body);
      await submission.save();
      
      res.status(201).json({
        message: 'Submission created successfully',
        submission: submission
      });
    } else {
      // Use fallback storage
      const existingSubmission = await fallbackStorage.findSubmissions({ email: req.body.email });
      if (existingSubmission.submissions.length > 0) {
        return res.status(400).json({ error: 'Email already exists' });
      }
      
      const submission = await fallbackStorage.createSubmission(req.body);
      
      res.status(201).json({
        message: 'Submission created successfully',
        submission: submission
      });
    }
  } catch (error) {
    console.error('Error creating submission:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error',
        details: Object.values(error.errors).map(err => err.message)
      });
    }
    res.status(500).json({ error: 'Failed to create submission' });
  }
});

// PUT update submission status
router.put('/:id/status', async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    
    if (isMongoConnected()) {
      // Use MongoDB
      const submission = await Submission.findByIdAndUpdate(
        req.params.id,
        { 
          status,
          adminNotes: adminNotes || '',
          lastModified: new Date()
        },
        { new: true, runValidators: true }
      );
      
      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }
      
      res.json({
        message: 'Status updated successfully',
        submission: submission
      });
    } else {
      // Use fallback storage
      const submission = await fallbackStorage.updateSubmissionStatus(req.params.id, status, adminNotes);
      
      if (!submission) {
        return res.status(404).json({ error: 'Submission not found' });
      }
      
      res.json({
        message: 'Status updated successfully',
        submission: submission
      });
    }
  } catch (error) {
    console.error('Error updating status:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// PUT update submission
router.put('/:id', async (req, res) => {
  try {
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    
    res.json({
      message: 'Submission updated successfully',
      submission: submission
    });
  } catch (error) {
    console.error('Error updating submission:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        error: 'Validation error',
        details: Object.values(error.errors).map(err => err.message)
      });
    }
    res.status(500).json({ error: 'Failed to update submission' });
  }
});

// DELETE submission
router.delete('/:id', async (req, res) => {
  try {
    const submission = await Submission.findByIdAndDelete(req.params.id);
    if (!submission) {
      return res.status(404).json({ error: 'Submission not found' });
    }
    
    res.json({ message: 'Submission deleted successfully' });
  } catch (error) {
    console.error('Error deleting submission:', error);
    res.status(500).json({ error: 'Failed to delete submission' });
  }
});

// GET statistics
router.get('/stats/overview', async (req, res) => {
  try {
    if (isMongoConnected()) {
      // Use MongoDB
      const total = await Submission.countDocuments();
      const pending = await Submission.countDocuments({ status: 'Pending' });
      const approved = await Submission.countDocuments({ status: 'Approved' });
      const rejected = await Submission.countDocuments({ status: 'Rejected' });
      
      // Recent submissions (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recent = await Submission.countDocuments({
        submissionDate: { $gte: sevenDaysAgo }
      });
      
      res.json({
        total,
        pending,
        approved,
        rejected,
        recent
      });
    } else {
      // Use fallback storage
      const stats = await fallbackStorage.getSubmissionStats();
      res.json(stats);
    }
  } catch (error) {
    console.error('Error fetching statistics:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
