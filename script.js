document.addEventListener('DOMContentLoaded', () => {
    // Create elements
    const cardContainer = document.createElement('div');
    cardContainer.id = 'card-container';

    const card = document.createElement('div');
    card.id = 'card';
    card.className = 'card';

    const thread1 = document.createElement('div');
    thread1.className = 'thread';
    const thread2 = document.createElement('div');
    thread2.className = 'thread';
    
    document.body.appendChild(cardContainer);
    cardContainer.appendChild(card);
    document.body.appendChild(thread1);
    document.body.appendChild(thread2);

    card.innerHTML = `
        <div class="card-hole left"></div>
        <div class="card-hole right"></div>
        <div id="card-front" class="card-content"></div>
        <div id="card-back" class="card-content"></div>
    `;

    const cardFront = document.getElementById('card-front');
    const cardBack = document.getElementById('card-back');
    const commandInput = document.getElementById('command-input');

    // --- Physics Simulation ---
    const cardBody = {
        x: window.innerWidth * 0.25,
        y: window.innerHeight * 0.25,
        vx: 0, vy: 0,
        angle: 0, av: 0,
        mass: 1, inertia: 0.8 // Decreased mass and inertia for more responsiveness
    };

    const anchor1 = { x: window.innerWidth * 0.25 - 100, y: 0, length: 200 };
    const anchor2 = { x: window.innerWidth * 0.25 + 100, y: 0, length: 200 };
    const stiffness = 0.1; // Increased stiffness
    const damping = 0.75; // Increased damping
    const gravity = 0.5;
    const straighteningForce = 0.08; // Increased straightening force
    let isDragging = false;

    const holeOffsetX = 80;
    const holeOffsetY = -241;

    function getAttachmentPoint(offsetX) {
        const angleRad = cardBody.angle * Math.PI / 180;
        const cosA = Math.cos(angleRad);
        const sinA = Math.sin(angleRad);
        const rotatedX = offsetX * cosA - holeOffsetY * sinA;
        const rotatedY = offsetX * sinA + holeOffsetY * cosA;
        return { x: cardBody.x + rotatedX, y: cardBody.y + rotatedY };
    }

    function applyRopeForce(anchor, offsetX) {
        const attachmentPoint = getAttachmentPoint(offsetX);
        const dx = attachmentPoint.x - anchor.x;
        const dy = attachmentPoint.y - anchor.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const stretch = dist - anchor.length;

        if (stretch > 0) {
            const force = stretch * stiffness;
            const fx = -force * (dx / dist);
            const fy = -force * (dy / dist);
            cardBody.vx += fx / cardBody.mass;
            cardBody.vy += fy / cardBody.mass;

            const torqueArmX = attachmentPoint.x - cardBody.x;
            const torqueArmY = attachmentPoint.y - cardBody.y;
            const torque = (fx * torqueArmY - fy * torqueArmX) / 1000;
            cardBody.av += torque / cardBody.inertia;
        }
    }

    function updatePhysics() {
        if (!isDragging) {
            applyRopeForce(anchor1, -holeOffsetX);
            applyRopeForce(anchor2, holeOffsetX);
            cardBody.vy += gravity;

            cardBody.av -= cardBody.angle * straighteningForce;

            cardBody.vx *= damping;
            cardBody.vy *= damping;
            cardBody.av *= damping;

            cardBody.x += cardBody.vx;
            cardBody.y += cardBody.vy;
            cardBody.angle += cardBody.av;
        }

        cardContainer.style.transform = `translate(${cardBody.x - 170}px, ${cardBody.y - 260}px) rotate(${cardBody.angle}deg)`;
        updateThread(thread1, anchor1, -holeOffsetX);
        updateThread(thread2, anchor2, holeOffsetX);

        requestAnimationFrame(updatePhysics);
    }

    function updateThread(thread, anchor, offsetX) {
        const attachmentPoint = getAttachmentPoint(offsetX);
        const dx = attachmentPoint.x - anchor.x;
        const dy = attachmentPoint.y - anchor.y;
        const length = Math.sqrt(dx * dx + dy * dy);
        const angle = Math.atan2(dy, dx) * 180 / Math.PI - 90;

        thread.style.height = `${length}px`;
        thread.style.left = `${anchor.x}px`;
        thread.style.top = `${anchor.y}px`;
        thread.style.transform = `rotate(${angle}deg)`;
    }

    card.addEventListener('mousedown', (e) => { isDragging = true; card.style.cursor = 'grabbing'; });
    document.addEventListener('mouseup', () => { isDragging = false; card.style.cursor = 'grab'; });
    document.addEventListener('mousemove', (e) => {
        if (isDragging) {
            cardBody.x = e.clientX;
            cardBody.y = e.clientY;
            cardBody.vx = 0; cardBody.vy = 0; cardBody.av = 0;
        }
    });

    // --- Content Sections ---
    const sections = {
        welcome: `
            <div class="id-header">
                <img src="idpic.jpg" class="profile-pic">
            </div>
            <div class="id-body">
                <h2>Shetty Akshay Krishna</h2>
                <p>Software Developer Intern</p>
                <ul class="id-details">
                    <li><strong>EMAIL:</strong> work4akshays@gmail.com</li>
                    <li><strong>PHONE:</strong> +91 9380779623</li>
                    <li><strong>GITHUB</strong> akshayvink</li>
                </ul>
            </div>
        `,
        about: `
            <h2>Professional Summary</h2>
            <p>BCA Graduate with hands-on project experience and strong foundational knowledge of computer applications. Experienced in digital marketing and currently working as a Software Developer Intern at Klientship. Passionate about AI, prompt engineering, and creative web development. Highly motivated to grow as a full-stack developer and contribute to innovative tech solutions.</p>
        `,
        experience: `
            <h2>Experience</h2>
            <div>
                <p><strong>Software Developer Intern – Klientship</strong> (Present)</p>
                <ul><li>Contributing to front-end and back-end development.</li><li>Collaborating with senior developers on real-world tasks.</li></ul>
                <p><strong>Digital Marketing Intern – LeadsArk</strong> (2021)</p>
                <ul><li>Trained in lead generation and digital campaigns.</li><li>Worked on social media promotion.</li></ul>
            </div>
        `,
        education: `
            <h2>Education</h2>
            <div>
                <p><strong>BCA - Govinda Dasa College</strong> (2025)</p>
                <p><strong>Higher Secondary - Hinduja College</strong> (2022)</p>
                <p><strong>Secondary School - Our Lady of Nazareth</strong> (2020)</p>
            </div>
        `,
        skills: `
            <h2>Skills</h2>
            <div>
                <p><strong>Proficient:</strong> HTML, CSS, PHP, Prompt Writing, AI Tools, Post Design</p>
                <p><strong>Basic:</strong> Python, Java, DBMS, Networking, OS</p>
                <p><strong>Languages:</strong> English, Hindi, Tulu, Kannada, Marathi</p>
            </div>
        `,
        projects: `
            <h2>Mini Project</h2>
            <p><strong>Hostel Management System</strong><br>A comprehensive system to manage hostel activities, built using HTML, CSS, and PHP.</p>
        `,
        certs: `
            <h2>Certifications</h2>
            <ul>
                <li>Career Essentials in Generative AI – Microsoft & LinkedIn</li>
                <li>DRDO NCC National Camp (2023)</li>
                <li>15+ Poetry Anthology Certificates</li>
            </ul>
        `,
        contact: `
            <h2>Contact</h2>
            <p>Please use the details on the front of the card to get in touch.</p>
        `
    };

    function switchSection(section) {
        if (sections[section]) {
            if (section === 'welcome') {
                card.classList.remove('flip');
            } else {
                cardBack.innerHTML = sections[section];
                card.classList.add('flip');
            }
        }
    }

    commandInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const command = e.target.value.toLowerCase().trim();
            switchSection(command);
            e.target.value = '';
        }
    });

    cardFront.innerHTML = sections.welcome;
    updatePhysics();
});