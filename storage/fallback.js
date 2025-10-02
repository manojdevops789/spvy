// Fallback storage system when MongoDB is not available
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data.json');

class FallbackStorage {
  constructor() {
    this.data = this.loadData();
  }

  loadData() {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Error loading fallback data:', error);
    }
    return { submissions: [] };
  }

  saveData() {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(this.data, null, 2));
    } catch (error) {
      console.error('Error saving fallback data:', error);
    }
  }

  // Submission methods
  async createSubmission(submissionData) {
    const submission = {
      _id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
      ...submissionData,
      submissionDate: new Date(),
      lastModified: new Date()
    };
    
    this.data.submissions.push(submission);
    this.saveData();
    return submission;
  }

  async findSubmissions(filter = {}, options = {}) {
    let submissions = [...this.data.submissions];
    
    // Apply filters
    if (filter.status && filter.status !== 'all') {
      submissions = submissions.filter(s => s.status === filter.status);
    }
    
    if (filter.$or) {
      submissions = submissions.filter(s => 
        filter.$or.some(condition => 
          Object.keys(condition).some(key => 
            s[key] && s[key].toLowerCase().includes(condition[key].$regex.toLowerCase())
          )
        )
      );
    }
    
    // Sort by submission date (newest first)
    submissions.sort((a, b) => new Date(b.submissionDate) - new Date(a.submissionDate));
    
    // Apply pagination
    const page = options.page || 1;
    const limit = options.limit || 10;
    const skip = (page - 1) * limit;
    
    const paginatedSubmissions = submissions.slice(skip, skip + limit);
    
    return {
      submissions: paginatedSubmissions,
      pagination: {
        current: page,
        pages: Math.ceil(submissions.length / limit),
        total: submissions.length,
        limit
      }
    };
  }

  async findSubmissionById(id) {
    return this.data.submissions.find(s => s._id === id);
  }

  async updateSubmissionStatus(id, status, adminNotes = '') {
    const submission = this.data.submissions.find(s => s._id === id);
    if (submission) {
      submission.status = status;
      submission.adminNotes = adminNotes;
      submission.lastModified = new Date();
      this.saveData();
      return submission;
    }
    return null;
  }

  async updateSubmission(id, data) {
    const submission = this.data.submissions.find(s => s._id === id);
    if (submission) {
      Object.assign(submission, data);
      submission.lastModified = new Date();
      this.saveData();
      return submission;
    }
    return null;
  }

  async deleteSubmission(id) {
    const index = this.data.submissions.findIndex(s => s._id === id);
    if (index !== -1) {
      this.data.submissions.splice(index, 1);
      this.saveData();
      return true;
    }
    return false;
  }

  async getSubmissionStats() {
    const total = this.data.submissions.length;
    const pending = this.data.submissions.filter(s => s.status === 'Pending').length;
    const approved = this.data.submissions.filter(s => s.status === 'Approved').length;
    const rejected = this.data.submissions.filter(s => s.status === 'Rejected').length;
    
    // Recent submissions (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recent = this.data.submissions.filter(s => 
      new Date(s.submissionDate) >= sevenDaysAgo
    ).length;
    
    return { total, pending, approved, rejected, recent };
  }
}

module.exports = new FallbackStorage();

