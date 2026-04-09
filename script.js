// Theme toggle
const root = document.documentElement;
const btn = document.getElementById('themeToggle');
const icon = document.getElementById('themeIcon');
const label = document.getElementById('themeLabel');
let dark = true;

if (btn) {
  btn.addEventListener('click', () => {
    dark = !dark;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    icon.textContent = dark ? '☀️' : '🌙';
    label.textContent = dark ? 'Light' : 'Dark';
  });
}

// Custom cursor (desktop only)
const cursor = document.getElementById('cursor');
const ring = document.getElementById('cursorRing');

function bindCursorEvents() {
  if(window.innerWidth > 768){
    document.querySelectorAll('a,button,.skill-card,.project-card,.cert-card').forEach(el => {
      // Remove previous listener by replacing (if any, though we only call it once usually)
      el.addEventListener('mouseenter', () => { 
        cursor.style.transform='translate(-50%,-50%) scale(1.8)'; 
        ring.style.transform='translate(-50%,-50%) scale(1.5)'; 
      });
      el.addEventListener('mouseleave', () => { 
        cursor.style.transform='translate(-50%,-50%) scale(1)'; 
        ring.style.transform='translate(-50%,-50%) scale(1)'; 
      });
    });
  }
}

if(window.innerWidth > 768 && cursor && ring){
  let mx=0,my=0,rx=0,ry=0;
  document.addEventListener('mousemove', e => { 
    mx=e.clientX; my=e.clientY; 
    cursor.style.left=mx+'px'; cursor.style.top=my+'px'; 
  });
  function animRing(){
    rx += (mx-rx)*0.12; ry += (my-ry)*0.12;
    ring.style.left=rx+'px'; ring.style.top=ry+'px';
    requestAnimationFrame(animRing);
  }
  animRing();
  bindCursorEvents();
}

// Nav shrink
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  if (nav) {
    nav.style.height = window.scrollY > 60 ? '52px' : '64px';
  }
});

// Fetch Data and Render
fetch('data.json')
  .then(response => response.json())
  .then(data => {
    // Render Hero
    if(data.hero) {
      const heroTag = document.getElementById('hero-tag');
      const heroName = document.getElementById('hero-name');
      const heroSubtitle = document.getElementById('hero-subtitle');
      const heroContacts = document.getElementById('hero-contacts');

      if(heroTag) heroTag.textContent = data.hero.tag;
      if(heroName) heroName.innerHTML = `${data.hero.firstName}<br><span class="highlight">${data.hero.lastName}</span>`;
      if(heroSubtitle) heroSubtitle.innerHTML = data.hero.subtitle;
      
      if(heroContacts) {
        heroContacts.innerHTML = data.hero.contacts.map(c => 
          `<a class="contact-pill" href="${c.url}"><span class="icon">${c.icon}</span> ${c.text}</a>`
        ).join('');
      }
    }

    // Render About
    if(data.about) {
      const aboutParas = document.getElementById('about-paragraphs');
      const aboutStats = document.getElementById('about-stats');

      if(aboutParas) {
        aboutParas.innerHTML = data.about.paragraphs.map(p => `<p>${p}</p>`).join('');
      }
      if(aboutStats) {
        aboutStats.innerHTML = data.about.stats.map(s => `
          <div class="stat-box">
            <span class="stat-num">${s.num}</span>
            <div class="stat-label">${s.label}</div>
          </div>
        `).join('');
      }
    }

    // Render Skills
    if(data.skills) {
      const skillsGrid = document.getElementById('skills-grid');
      if(skillsGrid) {
        skillsGrid.innerHTML = data.skills.map((s, idx) => `
          <div class="skill-card reveal reveal-delay-${idx % 4}">
            <div class="skill-card-icon">${s.icon}</div>
            <h3>${s.title}</h3>
            <div class="skill-tags">
              ${s.tags.map(t => `<span class="skill-tag">${t}</span>`).join('')}
            </div>
          </div>
        `).join('');
      }
    }

    // Render Education
    if(data.education) {
      const eduTimeline = document.getElementById('education-timeline');
      if(eduTimeline) {
        eduTimeline.innerHTML = data.education.map((e, idx) => `
          <div class="timeline-item reveal reveal-delay-${idx % 3}">
            <div class="edu-card">
              <div class="edu-top">
                <span class="edu-school">${e.school}</span>
                <span class="edu-date">${e.date}</span>
              </div>
              <div class="edu-degree">${e.degree}</div>
              <div class="edu-grade">${e.grade}</div>
            </div>
          </div>
        `).join('');
      }
    }

    // Render Projects
    if(data.projects) {
      const projectsGrid = document.getElementById('projects-grid');
      if(projectsGrid) {
        projectsGrid.innerHTML = data.projects.map((p, idx) => `
          <div class="project-card reveal reveal-delay-${idx % 2}">
            <div class="project-top">
              <div class="project-icon">${p.icon}</div>
              <div class="project-links">
                <a href="${p.link}" class="project-link">${p.linkText}</a>
              </div>
            </div>
            <h3>${p.title}</h3>
            <div class="project-stack">${p.stack}</div>
            <ul>
              ${p.details.map(d => `<li>${d}</li>`).join('')}
            </ul>
          </div>
        `).join('');
      }
    }

    // Render Certifications
    if(data.certifications) {
      const certsGrid = document.getElementById('certs-grid');
      if(certsGrid) {
        certsGrid.innerHTML = data.certifications.map((c, idx) => `
          <div class="cert-card reveal reveal-delay-${idx % 4}">
            <div class="cert-badge ${c.badgeClass}">${c.badgeIcon}</div>
            <span class="cert-name">${c.name}</span>
          </div>
        `).join('');
      }
    }

    // Initialize Intersection Observer for reveals after DOM updates
    initReveals();
    
    // Bind cursor events for loaded items
    bindCursorEvents();
    
    // Reveal Hero content
    const heroContent = document.querySelector('.hero-content');
    if(heroContent) {
      heroContent.style.transition = 'none';
      setTimeout(() => { heroContent.style.opacity='1'; }, 100);
    }
  })
  .catch(err => console.error('Error fetching data:', err));

function initReveals() {
  const reveals = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { 
      if(e.isIntersecting){ 
        e.target.classList.add('visible'); 
        io.unobserve(e.target); 
      } 
    });
  }, { threshold: 0.12 });
  reveals.forEach(el => io.observe(el));
}
