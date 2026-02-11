document.addEventListener('DOMContentLoaded', () => {
  fetch('personal.json')
    .then(res => res.json())
    .then(data => {
      if (data.error) {
        document.body.innerHTML += '<h1 style="color:red;text-align:center">Error loading profile data</h1>';
        return;
      }

      document.getElementById('name').textContent = data.name;
      document.getElementById('title').textContent = data.title;
      document.getElementById('summary').textContent = data.summary;
      document.getElementById('year').textContent = new Date().getFullYear();

      // Education
      const eduList = document.getElementById('education-list');
      data.education.forEach(item => {
        const div = document.createElement('div');
        div.innerHTML = `
          <h3>${item.degree}</h3>
          <p>${item.school} • ${item.year}</p>
          ${item.details ? `<p><em>${item.details}</em></p>` : ''}
        `;
        eduList.appendChild(div);
      });

      // Skills
      const skillsGrid = document.getElementById('skills-list');
      [...data.skills.technical, ...data.skills.soft, ...data.skills.tools].forEach(skill => {
        const span = document.createElement('div');
        span.className = 'skill-item';
        span.textContent = skill;
        skillsGrid.appendChild(span);
      });

      // Experience
      const expList = document.getElementById('experience-list');
      data.experience.forEach(exp => {
        const li = document.createElement('li');
        li.textContent = exp;
        expList.appendChild(li);
      });

      // Certifications
      const certList = document.getElementById('cert-list');
      data.certifications.forEach(cert => {
        const li = document.createElement('li');
        li.textContent = cert;
        certList.appendChild(li);
      });
    })
    .catch(err => {
      console.error('Fetch error:', err);
      document.getElementById('summary').textContent = 'Unable to load profile data. Please ensure the server is running.';
    });

  // Contact form
  const form = document.getElementById('contact-form');
  const msgEl = document.getElementById('form-message');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();
      msgEl.textContent = result.message;
      msgEl.style.color = result.success ? 'green' : 'red';
      if (result.success) form.reset();
    } catch (err) {
      msgEl.textContent = 'Something went wrong. Try again.';
      msgEl.style.color = 'red';
    }
  });
});