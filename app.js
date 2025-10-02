document.addEventListener('DOMContentLoaded', () => {
  // Pages
  const landingPage = document.getElementById('landing-page');
  const checklistPage = document.getElementById('checklist-page');
  const internFormPage = document.getElementById('intern-form-page');
  const adminLoginPage = document.getElementById('admin-login-page');
  const adminDashboard = document.getElementById('admin-dashboard');

  // Controls
  const adminLoginBtn = document.getElementById('admin-login');
  const headerLogoutBtn = document.getElementById('admin-logout-header');
  const startOnboardingBtn = document.getElementById('start-onboarding');
  const adminLoginForm = document.getElementById('admin-login-form');
  const loginError = document.getElementById('login-error');
  const tableBody = document.querySelector('#submissions-table tbody');
  const adminLogoutBtn = document.getElementById('admin-logout');

  // Checklist
  const checklistForm = document.getElementById('onboardingChecklist');
  const proceedBtn = document.getElementById('proceed-to-form');

  // Intern form
  const form = document.getElementById('onboarding-form');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const submitBtn = document.getElementById('submit-btn');
  const formSteps = document.querySelectorAll('.form-step');
  let currentStep = 0;

  // File upload handling
  let uploadedFiles = {
    photo: null,
    govId: null,
    pan: null,
    eduCert: null
  };

  // File upload handlers
  function setupFileUpload(fileInputId, previewId, fileType) {
    const fileInput = document.getElementById(fileInputId);
    const preview = document.getElementById(previewId);

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      try {
        preview.innerHTML = '<div class="uploading">Uploading...</div>';
        const response = await API.uploadFile(file);
        uploadedFiles[fileType] = response.file;
        preview.innerHTML = `
          <div class="upload-success">
            <span>✓ Uploaded: ${file.name}</span>
            <button type="button" onclick="removeFile('${fileType}')">Remove</button>
          </div>
        `;
      } catch (error) {
        console.error('Upload error:', error);
        preview.innerHTML = '<div class="upload-error">Upload failed. Please try again.</div>';
      }
    });
  }

  // Remove file function
  window.removeFile = function(fileType) {
    uploadedFiles[fileType] = null;
    document.getElementById(fileType + 'File').value = '';
    document.getElementById(fileType + 'Preview').innerHTML = '';
  };

  // Setup file uploads
  setupFileUpload('photoFile', 'photoPreview', 'photo');
  setupFileUpload('govIdFile', 'govIdPreview', 'govId');
  setupFileUpload('panFile', 'panPreview', 'pan');
  setupFileUpload('eduCertFile', 'eduCertPreview', 'eduCert');

  // Show a single page
  function showPage(pageEl) {
    [landingPage, checklistPage, internFormPage, adminLoginPage, adminDashboard].forEach(p => p.classList.add('hidden'));
    pageEl.classList.remove('hidden');
    window.scrollTo(0, 0);
  }

  // Show a single form step
  function showStep(index) {
    formSteps.forEach((step, i) => step.classList.toggle('form-step-active', i === index));
    prevBtn.disabled = (index === 0);
    if (index === formSteps.length - 1) {
      nextBtn.classList.add('hidden');
      submitBtn.classList.remove('hidden');
    } else {
      nextBtn.classList.remove('hidden');
      submitBtn.classList.add('hidden');
    }
  }

  // Landing → Checklist
  startOnboardingBtn.addEventListener('click', () => {
    showPage(checklistPage);
    // Initially hide proceed button
    proceedBtn.classList.add('hidden');
  });

  // Enable Proceed button when all checklist items are checked
  checklistForm.addEventListener('change', () => {
    const total = checklistForm.querySelectorAll('input[type="checkbox"]').length;
    const checked = checklistForm.querySelectorAll('input[type="checkbox"]:checked').length;
    proceedBtn.classList.toggle('hidden', checked !== total);
  });

  // Proceed to form
  proceedBtn.addEventListener('click', () => {
    showPage(internFormPage);
    showStep(0);
  });

  // Admin login
  adminLoginBtn.addEventListener('click', () => showPage(adminLoginPage));

  adminLoginForm.addEventListener('submit', async e => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value.trim();
    const password = document.getElementById('adminPassword').value;

    try {
      const response = await API.adminLogin(email, password);
      localStorage.setItem('adminToken', response.token);
      loginError.classList.add('hidden');
      adminLoginBtn.classList.add('hidden');
      headerLogoutBtn.classList.remove('hidden');
      showPage(adminDashboard);
      await loadSubmissions();
    } catch (error) {
      console.error('Login error:', error);
      loginError.classList.remove('hidden');
    }
  });

  // Load dashboard
  async function loadSubmissions() {
    try {
      tableBody.innerHTML = "<tr><td colspan='16'>Loading...</td></tr>";
      const response = await API.getSubmissions();
      const submissions = response.submissions;
      
      tableBody.innerHTML = "";
      submissions.forEach((s, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${s.fullName || '-'}</td>
          <td>${s.email || '-'}</td>
          <td>${s.phone || '-'}</td>
          <td>${s.dob ? new Date(s.dob).toLocaleDateString() : '-'}</td>
          <td>${s.institution || '-'}</td>
          <td>${s.degree || '-'}</td>
          <td>${s.gradYear || '-'}</td>
          <td>${s.experience || '-'}</td>
          <td>${s.skills || '-'}</td>
          <td>${s.emergencyName || '-'} (${s.emergencyRelation || '-'})<br>${s.emergencyPhone || '-'}</td>
          <td>${s.photoLink ? `<a href="${s.photoLink}" target="_blank">View</a>` : '-'}</td>
          <td>${s.govIdLink ? `<a href="${s.govIdLink}" target="_blank">View</a>` : '-'}</td>
          <td>${s.panLink ? `<a href="${s.panLink}" target="_blank">View</a>` : '-'}</td>
          <td>${s.eduCertLink ? `<a href="${s.eduCertLink}" target="_blank">View</a>` : '-'}</td>
          <td>${s.status || 'Pending'}</td>
          <td>
            <select data-id="${s._id}" data-index="${index}">
              <option value="Pending" ${s.status==="Pending"?"selected":""}>Pending</option>
              <option value="Approved" ${s.status==="Approved"?"selected":""}>Approved</option>
              <option value="Rejected" ${s.status==="Rejected"?"selected":""}>Rejected</option>
            </select>
          </td>
        `;
        tableBody.appendChild(row);
      });
    } catch (error) {
      console.error('Error loading submissions:', error);
      tableBody.innerHTML = "<tr><td colspan='16'>Error loading data</td></tr>";
    }
  }

  tableBody.addEventListener('change', async e => {
    if (e.target.tagName === "SELECT") {
      const submissionId = e.target.getAttribute("data-id");
      const newStatus = e.target.value;
      
      try {
        await API.updateSubmissionStatus(submissionId, newStatus);
        await loadSubmissions();
      } catch (error) {
        console.error('Error updating status:', error);
        alert('Failed to update status');
      }
    }
  });

  // Logout
  if (adminLogoutBtn) adminLogoutBtn.addEventListener('click', async () => {
    try {
      await API.adminLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('adminToken');
    adminLoginBtn.classList.remove('hidden');
    headerLogoutBtn.classList.add('hidden');
    showPage(landingPage);
  });

  // Header Logout button mirrors dashboard logout
  headerLogoutBtn.addEventListener('click', async () => {
    try {
      await API.adminLogout();
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('adminToken');
    adminLoginBtn.classList.remove('hidden');
    headerLogoutBtn.classList.add('hidden');
    showPage(landingPage);
  });

  // Step nav
  prevBtn.addEventListener('click', () => {
    if (currentStep > 0) { currentStep--; showStep(currentStep); }
  });
  nextBtn.addEventListener('click', () => { if (validateStep(currentStep)) { currentStep++; showStep(currentStep); } });

  // Validation
  function validateStep(stepIndex) {
    const inputs = formSteps[stepIndex].querySelectorAll('input,textarea');
    for (let input of inputs) {
      if (input.hasAttribute('required') && !input.value.trim()) {
        alert(`Please fill ${input.previousElementSibling?.textContent || 'all required fields'}.`);
        input.focus();
        return false;
      }
    }
    if (stepIndex === 0) { // DOB check
      const dobVal = document.getElementById('dob').value;
      if (dobVal) {
        const birthDate = new Date(dobVal);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) { age--; }
        if (age < 19) {
          alert("Intern must be at least 19 years old.");
          return false;
        }
      }
    }
    return true;
  }

  // Submit form
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    try {
      const formData = {};
      form.querySelectorAll('input, textarea').forEach(el => {
        if (el.name) formData[el.name] = el.value.trim();
      });

      // Use uploaded file URLs instead of manual links
      if (uploadedFiles.photo) formData.photoLink = uploadedFiles.photo.url;
      if (uploadedFiles.govId) formData.govIdLink = uploadedFiles.govId.url;
      if (uploadedFiles.pan) formData.panLink = uploadedFiles.pan.url;
      if (uploadedFiles.eduCert) formData.eduCertLink = uploadedFiles.eduCert.url;

      // Convert date string to Date object
      if (formData.dob) {
        formData.dob = new Date(formData.dob);
      }

      await API.createSubmission(formData);

      document.getElementById('success-toast').classList.remove('hidden');
      setTimeout(() => document.getElementById('success-toast').classList.add('hidden'), 3000);

      form.reset();
      uploadedFiles = { photo: null, govId: null, pan: null, eduCert: null };
      currentStep = 0;
      showStep(currentStep);
      showPage(landingPage);
    } catch (error) {
      console.error('Submission error:', error);
      alert('Failed to submit application. Please try again.');
    }
  });

  // Init
  if (localStorage.getItem('adminToken')) {
    adminLoginBtn.classList.add('hidden');
    headerLogoutBtn.classList.remove('hidden');
  } else {
    adminLoginBtn.classList.remove('hidden');
    headerLogoutBtn.classList.add('hidden');
  }
  showPage(landingPage);
});
