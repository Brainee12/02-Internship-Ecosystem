// Intern Management System Application
// State Management and Application Logic

// Application State
const AppState = {
    currentUser: null,
    currentPage: 'landing-page',

    // Save user session to localStorage (only user info, not dashboard data)
    saveUserSession() {
        if (this.currentUser) {
            localStorage.setItem('loggedInUser', JSON.stringify({
                id: this.currentUser.id,
                name: this.currentUser.name,
                email: this.currentUser.email,
                role: this.currentUser.role,
                isLoggedIn: true
            }));
        }
    },
    
    // Load user session from localStorage
    loadUserSession() {
        const savedSession = localStorage.getItem('loggedInUser');
        if (savedSession) {
            try {
                const parsedSession = JSON.parse(savedSession);
                this.currentUser = parsedSession;
                
                // If this is an intern, ensure we have the complete profile data
                if (parsedSession.role === 'intern') {
                    const internProfile = this.interns.find(i => i.id === parsedSession.id);
                    if (internProfile) {
                        // Keep the isLoggedIn flag from the session
                        const isLoggedIn = this.currentUser.isLoggedIn;
                        
                        // Update currentUser with complete profile data
                        this.currentUser = {
                            ...internProfile,
                            role: 'intern',
                            isLoggedIn: isLoggedIn
                        };
                    }
                }
                // If this is an admin, ensure we have the complete profile data
                else if (parsedSession.role === 'admin') {
                    const adminProfile = this.admins.find(a => a.id === parsedSession.id);
                    if (adminProfile) {
                        // Keep the isLoggedIn flag from the session
                        const isLoggedIn = this.currentUser.isLoggedIn;
                        
                        // Update currentUser with complete profile data
                        this.currentUser = {
                            ...adminProfile,
                            role: 'admin',
                            isLoggedIn: isLoggedIn
                        };
                    }
                }
                
                return true;
            } catch (error) {
                console.error('Error loading session:', error);
                localStorage.removeItem('loggedInUser');
                return false;
            }
        }
        return false;
    },
    
    // Clear user session from localStorage (keeps all other data intact)
    clearUserSession() {
        localStorage.removeItem('loggedInUser');
        this.currentUser = null;
        this.currentPage = 'landing-page';
    },
    
    // Load dashboard data from localStorage
    loadDashboardData() {
        try {
            // Load interns
            const savedInterns = localStorage.getItem('interns');
            if (savedInterns) {
                this.interns = JSON.parse(savedInterns);
            }
            
            // Load tasks
            const savedTasks = localStorage.getItem('tasks');
            if (savedTasks) {
                this.tasks = JSON.parse(savedTasks);
            }
            
            // Load admins
            const savedAdmins = localStorage.getItem('admins');
            if (savedAdmins) {
                this.admins = JSON.parse(savedAdmins);
            }
            
            // Load news
            const savedNews = localStorage.getItem('news');
            if (savedNews) {
                this.news = JSON.parse(savedNews);
            }
            
            // Load attendance
            const savedAttendance = localStorage.getItem('attendance');
            if (savedAttendance) {
                this.attendance = JSON.parse(savedAttendance);
            }
            
            // Load notifications
            const savedNotifications = localStorage.getItem('notifications');
            if (savedNotifications) {
                this.notifications = JSON.parse(savedNotifications);
            }
            
            // Load submissions
            const savedSubmissions = localStorage.getItem('submissions');
            if (savedSubmissions) {
                this.submissions = JSON.parse(savedSubmissions);
            }

            // Load documents
            const savedDocuments = localStorage.getItem('documents');
            if (savedDocuments) {
                this.documents = JSON.parse(savedDocuments);
            }
            
        } catch (error) {
            console.error('Error loading dashboard data from localStorage:', error);
        }
    },
    
    // Save dashboard data to localStorage
    saveDashboardData() {
        try {
            localStorage.setItem('interns', JSON.stringify(this.interns));
            localStorage.setItem('tasks', JSON.stringify(this.tasks));
            localStorage.setItem('admins', JSON.stringify(this.admins));
            localStorage.setItem('news', JSON.stringify(this.news));
            localStorage.setItem('attendance', JSON.stringify(this.attendance));
            localStorage.setItem('notifications', JSON.stringify(this.notifications));
            localStorage.setItem('submissions', JSON.stringify(this.submissions));
            localStorage.setItem('documents', JSON.stringify(this.documents));
        } catch (error) {
            console.error('Error saving dashboard data to localStorage:', error);
        }
    },
    
    interns: [],
    admins: [],
    tasks: [],
    feedback: [],
    attendance: [],
    documents: [],
    notifications: [],
    submissions: [],
    news: []
};

// Utility Functions
function generateId() {
    return Date.now().toString();
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => document.body.removeChild(toast), 300);
    }, 3000);
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString();
}

function createBadge(text, variant = '') {
    return `<span class="badge ${variant}">${text}</span>`;
}

// Navigation Functions
function navigateTo(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show target page
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
        AppState.currentPage = pageId;
        
        // Update header visibility
        const header = document.getElementById('header');
        if (pageId === 'admin-dashboard' || pageId === 'intern-dashboard') {
            header.classList.remove('hidden');
            updateHeader();
        } else {
            header.classList.add('hidden');
        }
        
        // Initialize page-specific functionality
        initializePage(pageId);
    }
}

function updateHeader() {
    if (AppState.currentUser) {
        const userName = document.getElementById('user-name');
        const userAvatar = document.getElementById('user-avatar');
        const headerSubtitle = document.getElementById('header-subtitle');
        
        // Update user name and subtitle
        userName.textContent = AppState.currentUser.name;
        headerSubtitle.textContent = AppState.currentUser.role === 'admin' ? 'Admin Dashboard' : 'Intern Dashboard';
        
        // Update profile image if user is an intern
        if (AppState.currentUser.role === 'intern') {
            const currentIntern = AppState.interns.find(i => i.id === AppState.currentUser.id);
            if (currentIntern && currentIntern.profileImage) {
                userAvatar.innerHTML = `<img src="${currentIntern.profileImage}" alt="${currentIntern.name}" style="width: 100%; height: 100%; border-radius: 50%; object-fit: cover;">`;
            } else {
                userAvatar.innerHTML = '<i data-lucide="user"></i>';
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }
        }
    }
}

// Page Initialization
function initializePage(pageId) {
    switch (pageId) {
        case 'landing-page':
            initializeLandingPage();
            break;
        case 'admin-dashboard':
            initializeAdminDashboard();
            renderAdminNotifications();
            renderSubmissionsList();

            break;
        case 'intern-dashboard':
            initializeInternDashboard();
            updateNotificationBell();
            break;
        case 'database-schema':
            initializeDatabaseSchema();
            break;
    }
}

// Landing Page Functions
function initializeLandingPage() {
    initializeNewsCarousel();
} 

let currentNewsIndex = 0;
let newsTimer;

async function initializeNewsCarousel() {
    const newsContainer = document.getElementById('news-container');
    const indicatorsContainer = document.getElementById('news-indicators');
    
    if (!newsContainer || !indicatorsContainer) return;
    
    // Try to load news from Supabase, fallback to local data
    let newsData = AppState.news;
    try {
        if (window.SupabaseDB) {
            const supabaseNews = await window.SupabaseDB.getNews();
            if (supabaseNews && supabaseNews.length > 0) {
                // Transform Supabase data to match our format
                newsData = supabaseNews.map(item => ({
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    content: item.content,
                    date: new Date(item.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                    }),
                    image: item.image_url || 'public/hero-image.jpg',
                    createdBy: item.created_by,
                    createdAt: item.created_at
                }));
                // Update AppState with fresh data
                AppState.news = newsData;
            }
        }
    } catch (error) {
        console.error('Error loading news from Supabase:', error);
        // Continue with local data
    }
    
    // Create news items
    newsContainer.innerHTML = newsData.map((item, index) => `
        <div class="news-item ${index === 0 ? 'active' : ''}" data-index="${index}">
            <div class="news-content">
                <div class="news-date">${item.date}</div>
                <h3 class="news-title">${item.title}</h3>
                <p class="news-description">${item.description}</p>
                <button class="btn btn-outline">Read More</button>
            </div>
            <div class="news-image">
                <img src="${item.image}" alt="${item.title}">
            </div>
        </div>
    `).join('');
    
    // Create indicators
    indicatorsContainer.innerHTML = newsData.map((_, index) => `
        <button class="indicator ${index === 0 ? 'active' : ''}" onclick="goToNews(${index})"></button>
    `).join('');
    
    // Set up navigation
    document.getElementById('news-prev').onclick = prevNews;
    document.getElementById('news-next').onclick = nextNews;
    
    // Start auto-rotation
    startNewsTimer();
}

function goToNews(index) {
    currentNewsIndex = index;
    updateNewsDisplay();
    resetNewsTimer();
}

function nextNews() {
    currentNewsIndex = (currentNewsIndex + 1) % AppState.news.length;
    updateNewsDisplay();
    resetNewsTimer();
}

function prevNews() {
    currentNewsIndex = (currentNewsIndex - 1 + AppState.news.length) % AppState.news.length;
    updateNewsDisplay();
    resetNewsTimer();
}

function updateNewsDisplay() {
    // Update news items
    document.querySelectorAll('.news-item').forEach((item, index) => {
        item.classList.toggle('active', index === currentNewsIndex);
    });
    
    // Update indicators
    document.querySelectorAll('.indicator').forEach((indicator, index) => {
        indicator.classList.toggle('active', index === currentNewsIndex);
    });
}

function startNewsTimer() {
    newsTimer = setInterval(() => {
        nextNews();
    }, 45000); // Auto-switch every 45 seconds
}

function resetNewsTimer() {
    clearInterval(newsTimer);
    startNewsTimer();
}

// Authentication Functions
async function handleAdminLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Check locally created admins first
    const localAdmin = AppState.admins.find(a => a.email === email && a.password === password);
    if (localAdmin) {
        AppState.currentUser = {
            ...localAdmin,
            role: 'admin',
            isLoggedIn: true
        };
        AppState.saveUserSession();
        showToast('Login successful!');
        navigateTo('admin-dashboard');
        return;
    }
    
    // Try Supabase authentication
    try {
        if (window.SupabaseDB) {
            const supabaseAdmin = await window.SupabaseDB.getAdminByEmail(email);

            if (supabaseAdmin && supabaseAdmin.password_hash === password) {
                AppState.currentUser = {
                    id: supabaseAdmin.id,
                    name: supabaseAdmin.name,
                    email: supabaseAdmin.email,
                    role: supabaseAdmin.role,
                    isLoggedIn: true
                };
                AppState.saveUserSession();
                showToast('Login successful!');
                navigateTo('admin-dashboard');
                return;
            }
        }
    } catch (error) {
        console.error('Supabase login error:', error);
    }
    
    showToast('Invalid credentials. Please try again or create a new account', 'error');
}

async function handleInternLogin(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const email = formData.get('email');
    const password = formData.get('password');
    
    // Check locally created interns first
    const localIntern = AppState.interns.find(i => i.email === email && i.password === password);
    if (localIntern) {
        AppState.currentUser = {
            ...localIntern,
            role: 'intern',
            isLoggedIn: true
        };
        AppState.saveUserSession();
        showToast(`Welcome back, ${localIntern.name}!`);
        navigateTo('intern-dashboard');
        return;
    }
    
    // Try Supabase authentication
    try {
        if (window.SupabaseDB) {
            const supabaseIntern = await window.SupabaseDB.getInternByEmail(email);

            if (supabaseIntern && supabaseIntern.password_hash === password) {
                AppState.currentUser = {
                    id: supabaseIntern.id,
                    name: supabaseIntern.name,
                    email: supabaseIntern.email,
                    role: 'intern',
                    isLoggedIn: true
                };
                AppState.saveUserSession();
                showToast(`Welcome back, ${supabaseIntern.name}!`);
                navigateTo('intern-dashboard');
                return;
            }
        }
    } catch (error) {
        console.error('Supabase login error:', error);
    }
    
    showToast('Invalid credentials. Please try again or create a new account', 'error');
}

async function handleAdminSignup(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const role = formData.get('role');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    // Basic validation
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        return;
    }
    
    // Check if email already exists locally
    const existingAdmin = AppState.admins.find(a => a.email === email);
    if (existingAdmin) {
        showToast('An admin with this email already exists', 'error');
        return;
    }
    
    try {
        // Try to create admin in Supabase first
        if (window.SupabaseDB) {
            const adminData = {
                name,
                email,
                role,
                password_hash: password // In production, this should be properly hashed
            };
            
            const result = await window.SupabaseDB.createAdmin(adminData);
            if (result) {
                showToast('Admin account created successfully!');
                navigateTo('admin-login');
                return;
            }
        }
    } catch (error) {
        console.error('Supabase error, falling back to local storage:', error);
        showToast('Database connection issue. Creating account locally.', 'warning');
    }
    
    // Fallback to local storage
    const newAdmin = {
        id: generateId(),
        name,
        email,
        role,
        password,
        createdAt: new Date().toISOString()
    };
    
    AppState.admins.push(newAdmin);
    // Add this line to save the updated admins array to localStorage
    AppState.saveDashboardData();
    showToast('Admin account created successfully! (Local storage)');
    navigateTo('admin-login');
}

async function handleInternSignup(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const name = formData.get('name');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const university = formData.get('university');
    const program = formData.get('program');
    const skillsString = formData.get('skills');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');
    
    // Basic validation
    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }
    
    if (password.length < 6) {
        showToast('Password must be at least 6 characters long', 'error');
        return;
    }
    
    // Check if email already exists locally
    const existingIntern = AppState.interns.find(i => i.email === email);
    if (existingIntern) {
        showToast('An intern with this email already exists', 'error');
        return;
    }
    
    // Parse skills
    const skills = skillsString.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0);
    
    try {
        // Try to create intern in Supabase first
        if (window.SupabaseDB) {
            const internData = {
                name,
                email,
                phone,
                university,
                program,
                skills,
                status: 'active',
                startDate: new Date().toISOString().split('T')[0],
                endDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                assignedAdminId: AppState.admins.length > 0 ? AppState.admins[0].id : null,
                password_hash: password // In production, this should be properly hashed
            };
            
            const result = await window.SupabaseDB.createIntern(internData);
            if (result) {
                showToast('Intern account created successfully!');
                navigateTo('intern-login');
                return;
            }
        }
    } catch (error) {
        console.error('Supabase error, falling back to local storage:', error);
        showToast('Database connection issue. Creating account locally.', 'warning');
    }
    
    // Fallback to local storage
    const newIntern = {
        id: generateId(),
        name,
        email,
        phone,
        university,
        program,
        skills,
        password, // Store password for demo purposes
        status: 'active',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        assignedAdminId: AppState.admins.length > 0 ? AppState.admins[0].id : null
    };
    
    AppState.interns.push(newIntern);
    // Save the updated interns array to localStorage
    AppState.saveDashboardData();
    
    showToast('Intern account created successfully! (Local storage)');
    navigateTo('intern-login');
}

function handleLogout() {
    // Clear only the user session, preserve all other localStorage data
    AppState.clearUserSession();
    navigateTo('landing-page');
    showToast('Logged out successfully');
}

// Admin Dashboard Functions
function initializeAdminDashboard() {
    updateAdminStats();
    renderRecentActivity();
    setupAdminTabs();
    renderInternsList();
    renderTasksList();
    renderAttendanceList();
    renderNewsList();
}

function updateAdminStats() {
    const activeInterns = AppState.interns.filter(i => i.status === 'active').length;
    const totalTasks = AppState.tasks.length;
    const completedTasks = AppState.tasks.filter(t => t.status === 'completed').length;
    const pendingTasks = AppState.tasks.filter(t => t.status === 'pending').length;
    
    document.getElementById('active-interns-count').textContent = activeInterns;
    document.getElementById('total-tasks-count').textContent = totalTasks;
    document.getElementById('completed-tasks-count').textContent = completedTasks;
    document.getElementById('pending-tasks-count').textContent = pendingTasks;
}

function renderRecentActivity() {
    const recentActivityList = document.getElementById('recent-activity-list');
    if (!recentActivityList) return;
    
    const recentTasks = AppState.tasks.slice(0, 5);
    recentActivityList.innerHTML = recentTasks.map(task => {
        const intern = AppState.interns.find(i => i.id === task.internId);
        const statusVariant = task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : '';
        
        return `
            <div class="flex items-center justify-between border-b pb-2 mb-2">
                <div>
                    <p class="font-medium">${task.title}</p>
                    <p class="text-sm text-muted-foreground">Assigned to: ${intern?.name || 'Unknown'}</p>
                </div>
                ${createBadge(task.status, statusVariant)}
            </div>
        `;
    }).join('');
}

function setupAdminTabs() {
    const navButtons = document.querySelectorAll('#admin-dashboard .nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            switchAdminTab(tabId);
        });
    });
}

function switchAdminTab(tabId) {
    // Update nav buttons
    document.querySelectorAll('#admin-dashboard .nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    
    // Update tab content
    document.querySelectorAll('#admin-dashboard .tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}-tab`);
    });
}

function renderInternsList() {
    const internsList = document.getElementById('interns-list');
    if (!internsList) return;
    
    internsList.innerHTML = AppState.interns.map(intern => {
        const profileImage = intern.profileImage || 'public/placeholder.svg';
        
        return `
        <div class="item-card">
            <div class="item-header">
                <div class="item-info">
                    <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.5rem;">
                        <img src="${profileImage}" alt="${intern.name}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover; border: 1px solid var(--border);">
                        <h3>${intern.name}</h3>
                    </div>
                    <p>${intern.email}</p>
                    <p>${intern.university} - ${intern.program}</p>
                    <div class="skills-list">
                        ${intern.skills.map(skill => createBadge(skill, 'secondary')).join('')}
                    </div>
                </div>
                <div class="item-actions">
                    ${createBadge(intern.status, intern.status === 'active' ? 'success' : 'secondary')}
                    <button class="btn btn-outline btn-sm" onclick="editIntern('${intern.id}')">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="deleteIntern('${intern.id}')" style="color: var(--destructive);">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        </div>
        `;
    }).join('');
    
    // Re-initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderTasksList() {
    const tasksList = document.getElementById('tasks-list');
    if (!tasksList) return;
    
    tasksList.innerHTML = AppState.tasks.map(task => {
        const intern = AppState.interns.find(i => i.id === task.internId);
        const statusVariant = task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : '';
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <div class="item-info">
                        <h3>${task.title}</h3>
                        <p>${task.description}</p>
                        <div style="display: flex; gap: 1rem; margin-top: 0.5rem; font-size: 0.875rem;">
                            <span>Assigned to: <strong>${intern?.name || 'Unknown'}</strong></span>
                            <span>Deadline: <strong>${formatDate(task.deadline)}</strong></span>
                        </div>
                        ${task.submissionUrl ? '<div style="margin-top: 0.5rem;"><span style="color: var(--success); font-size: 0.875rem;">✓ Submitted</span></div>' : ''}
                    </div>
                    <div class="item-actions">
                        ${createBadge(task.status, statusVariant)}
                        <button class="btn btn-outline btn-sm" onclick="editTask('${task.id}')">
                            <i data-lucide="edit"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderAttendanceList() {
    const attendanceList = document.getElementById('attendance-list');
    if (!attendanceList) return;
    
    // Show mark attendance buttons first
    let html = '<h3 style="margin-bottom: 1rem;">Mark Attendance</h3>';
    html += '<div style="display: grid; gap: 1rem; margin-bottom: 2rem;">';
    html += AppState.interns.map(intern => `
        <div class="item-card">
            <div class="item-header">
                <div class="item-info">
                    <h3>${intern.name}</h3>
                    <p>${intern.email}</p>
                </div>
                <div class="item-actions">
                    <button class="btn btn-outline btn-sm" onclick="markAttendance('${intern.id}', 'present')" style="color: var(--success);">
                        Present
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="markAttendance('${intern.id}', 'late')" style="color: var(--warning);">
                        Late
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="markAttendance('${intern.id}', 'absent')" style="color: var(--destructive);">
                        Absent
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    html += '</div>';
    
    // Show attendance records
    if (AppState.attendance.length > 0) {
        html += '<h3 style="margin-bottom: 1rem; margin-top: 2rem;">Attendance Records</h3>';
        html += '<div style="display: grid; gap: 1rem;">';
        
        // Sort attendance by timestamp (most recent first)
        const sortedAttendance = [...AppState.attendance].sort((a, b) => {
            return (b.timestamp || 0) - (a.timestamp || 0);
        });
        
        html += sortedAttendance.map(record => {
            const intern = AppState.interns.find(i => i.id === record.internId);
            const statusColor = record.status === 'present' ? 'var(--success)' : 
                              record.status === 'late' ? 'var(--warning)' : 'var(--destructive)';
            
            return `
                <div class="item-card">
                    <div class="item-header">
                        <div class="item-info">
                            <h3>${intern?.name || 'Unknown Intern'}</h3>
                            <p>${intern?.email || 'N/A'}</p>
                            <div style="display: flex; gap: 1rem; margin-top: 0.5rem; font-size: 0.875rem;">
                                <span><strong>Date:</strong> ${record.date}</span>
                                <span><strong>Time:</strong> ${record.dateTime || record.checkInTime}</span>
                            </div>
                        </div>
                        <div class="item-actions">
                            <span style="padding: 0.25rem 0.75rem; border-radius: var(--radius); background-color: ${statusColor}; color: white; font-weight: 500; text-transform: capitalize;">
                                ${record.status}
                            </span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
        html += '</div>';
    } else {
        html += '<p style="text-align: center; color: var(--muted-foreground); margin-top: 2rem;">No attendance records yet.</p>';
    }
    
    attendanceList.innerHTML = html;
}

function renderNewsList() {
    const newsList = document.getElementById('news-list');
    if (!newsList) return;
    
    newsList.innerHTML = AppState.news.map(newsItem => `
        <div class="item-card">
            <div class="item-header">
                <div class="item-info" style="flex: 1;">
                    <h3>${newsItem.title}</h3>
                    <p>${newsItem.description}</p>
                    <div style="display: flex; gap: 1rem; margin-top: 0.5rem; font-size: 0.875rem;">
                        <span>Date: <strong>${newsItem.date}</strong></span>
                        <span>Created: <strong>${formatDate(newsItem.createdAt)}</strong></span>
                    </div>
                </div>
                <div class="item-actions">
                    <button class="btn btn-outline btn-sm" onclick="editNews('${newsItem.id}')">
                        <i data-lucide="edit"></i>
                    </button>
                    <button class="btn btn-outline btn-sm" onclick="deleteNews('${newsItem.id}')" style="color: var(--destructive);">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Admin Action Functions
function editIntern(internId) {
    const intern = AppState.interns.find(i => i.id === internId);
    if (!intern) {
        showToast('Intern not found', 'error');
        return;
    }
    
    openEditInternModal(intern);
}

function openEditInternModal(intern) {
    const modal = document.getElementById('edit-intern-modal');
    if (!modal) {
        showToast('Edit intern modal not found', 'error');
        return;
    }
    
    // Populate form fields with intern data
    document.getElementById('edit-intern-name').value = intern.name || '';
    document.getElementById('edit-intern-email').value = intern.email || '';
    document.getElementById('edit-intern-phone').value = intern.phone || '';
    document.getElementById('edit-intern-university').value = intern.university || '';
    document.getElementById('edit-intern-program').value = intern.program || '';
    document.getElementById('edit-intern-skills').value = intern.skills ? intern.skills.join(', ') : '';
    document.getElementById('edit-intern-status').value = intern.status || 'active';
    document.getElementById('edit-intern-start-date').value = intern.startDate || '';
    document.getElementById('edit-intern-end-date').value = intern.endDate || '';
    
    // Store intern ID for form submission
    modal.dataset.internId = intern.id;
    
    // Show modal
    modal.style.display = 'flex';
    
    // Set up form handler
    const form = document.getElementById('edit-intern-form');
    if (form) {
        form.onsubmit = handleEditIntern;
    }
}

function closeEditInternModal() {
    const modal = document.getElementById('edit-intern-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('edit-intern-form').reset();
        delete modal.dataset.internId;
    }
}

async function handleEditIntern(event) {
    event.preventDefault();
    const modal = document.getElementById('edit-intern-modal');
    const internId = modal.dataset.internId;
    
    if (!internId) {
        showToast('Error updating intern: Intern ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const skillsString = formData.get('skills');
    const skills = skillsString ? skillsString.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0) : [];
    
    // Find and update the intern
    const internIndex = AppState.interns.findIndex(i => i.id === internId);
    if (internIndex === -1) {
        showToast('Error updating intern: Intern not found', 'error');
        return;
    }
    
    // Update intern data
    AppState.interns[internIndex] = {
        ...AppState.interns[internIndex],
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        university: formData.get('university'),
        program: formData.get('program'),
        skills: skills,
        status: formData.get('status'),
        startDate: formData.get('startDate'),
        endDate: formData.get('endDate')
    };
    
    try {
        // Save updated interns array to localStorage
        localStorage.setItem('interns', JSON.stringify(AppState.interns));
        
        // Try to update in Supabase if available (but don't fail if it doesn't work)
        if (window.SupabaseDB) {
            try {
                await window.SupabaseDB.updateIntern(internId, AppState.interns[internIndex]);
            } catch (supabaseError) {
                console.warn('Supabase update failed, but localStorage updated:', supabaseError);
            }
        }
        
        // Refresh the admin interns list
        renderInternsList();
        updateAdminStats();
        
        // If the updated intern is currently logged in, update their session and refresh their dashboard
        if (AppState.currentUser && AppState.currentUser.id === internId) {
            AppState.currentUser.name = formData.get('name');
            AppState.currentUser.email = formData.get('email');
            AppState.saveUserSession();
            
            // If intern dashboard is visible, refresh it
            const internDashboard = document.getElementById('intern-dashboard');
            if (internDashboard && internDashboard.classList.contains('active')) {
                updateHeader();
                updateInternStats();
                renderInternPersonalInfo();
                renderInternDetails();
            }
        }
        
        // Close modal first
        closeEditInternModal();
        
        // Show success toast AFTER everything is done
        showToast('Intern updated successfully!');
        
    } catch (error) {
        console.error('Error updating intern:', error);
        showToast('Error updating intern: ' + error.message, 'error');
    }
}

function deleteIntern(internId) {
    if (confirm('Are you sure you want to delete this intern?')) {
        AppState.interns = AppState.interns.filter(i => i.id !== internId);
        renderInternsList();
        updateAdminStats();
        showToast('Intern deleted successfully');
    }
}

function markAttendance(internId, status) {
    const now = Date.now();
    const twelveHoursInMs = 12 * 60 * 60 * 1000; // 12 hours in milliseconds
    
    // Check if attendance was already marked within the last 12 hours
    const recentAttendance = AppState.attendance.find(a => {
        if (a.internId === internId && a.timestamp) {
            const timeDiff = now - a.timestamp;
            return timeDiff < twelveHoursInMs;
        }
        return false;
    });
    
    if (recentAttendance) {
        // Updated toast message
        showToast('Attendance already marked for today', 'error');
        return;
    }
    
    // Create new attendance record with timestamp
    const attendance = {
        id: generateId(),
        internId,
        date: new Date().toISOString().split('T')[0],
        timestamp: now,
        dateTime: new Date().toLocaleString(),
        status,
        checkInTime: new Date().toLocaleTimeString(),
        markedBy: AppState.currentUser?.id
    };
    
    AppState.attendance.push(attendance);
    
    // Save to localStorage
    localStorage.setItem('attendance', JSON.stringify(AppState.attendance));
    
    // Refresh the attendance list display
    renderAttendanceList();
    
    showToast(`Attendance marked as ${status}`);
}

function openCreateTaskModal() {
    const modal = document.getElementById('create-task-modal');
    if (modal) {
        modal.style.display = 'flex';
        populateTaskAssigneeOptions();
        
        // Set up form handler
        const form = document.getElementById('create-task-form');
        if (form) {
            form.onsubmit = handleCreateTask;
        }
    }
}

function closeCreateTaskModal() {
    const modal = document.getElementById('create-task-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('create-task-form').reset();
    }
}

function populateTaskAssigneeOptions() {
    const select = document.getElementById('task-assignee');
    if (select) {
        select.innerHTML = '<option value="">Select an intern</option><option value="all">✓ Select All Interns</option>' +
            AppState.interns.map(intern => 
                `<option value="${intern.id}">${intern.name} (${intern.email})</option>`
            ).join('');
    }
}

function handleCreateTask(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const assignedTo = formData.get('assignedTo');
    
    // Check if "Select All Interns" option was chosen
    if (assignedTo === 'all') {
        // Create task for all interns
        let tasksCreated = 0;
        AppState.interns.forEach(intern => {
            const newTask = {
                id: generateId() + '-' + intern.id, // Unique ID for each task
                title: formData.get('title'),
                description: formData.get('description'),
                internId: intern.id,
                assignedAdminId: AppState.currentUser?.id,
                status: 'pending',
                priority: formData.get('priority'),
                deadline: formData.get('dueDate'),
                createdAt: new Date().toISOString()
            };
            AppState.tasks.push(newTask);
            tasksCreated++;
        });
        
        renderTasksList();
        updateAdminStats();
        closeCreateTaskModal();
        showToast(`Task created for ${tasksCreated} interns successfully!`);
    } else {
        // Create task for single intern
        const newTask = {
            id: generateId(),
            title: formData.get('title'),
            description: formData.get('description'),
            internId: assignedTo,
            assignedAdminId: AppState.currentUser?.id,
            status: 'pending',
            priority: formData.get('priority'),
            deadline: formData.get('dueDate'),
            createdAt: new Date().toISOString()
        };
        
        AppState.tasks.push(newTask);
        renderTasksList();
        updateAdminStats();
        closeCreateTaskModal();
        showToast('Task created successfully!');
    }
}

function openCreateNewsModal() {
    const modal = document.getElementById('create-news-modal');
    if (modal) {
        modal.style.display = 'flex';
        
        // Set up form handler
        const form = document.getElementById('create-news-form');
        if (form) {
            form.onsubmit = handleCreateNews;
        }
    }
}

function closeCreateNewsModal() {
    const modal = document.getElementById('create-news-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('create-news-form').reset();
    }
}

async function handleCreateNews(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    
    const title = formData.get('title');
    const content = formData.get('content');
    const published = formData.get('published') === 'on';
    const imageFile = formData.get('image');
    
    // Validate required fields
    if (!title || !content) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Handle image upload
    let imageUrl = null;
    if (imageFile && imageFile.size > 0) {
        // Create a data URL for the uploaded image
        try {
            imageUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(imageFile);
            });
        } catch (error) {
            console.error('Error reading image file:', error);
            showToast('Error processing image file', 'error');
            return;
        }
    }
    
    const newsData = {
        title: title,
        description: content.substring(0, 150) + (content.length > 150 ? '...' : ''),
        content: content,
        image_url: imageUrl,
        created_by: AppState.currentUser?.id,
        published: published
    };
    
    let supabaseSuccess = false;
    
    // Try to save to Supabase first
    if (window.SupabaseDB) {
        try {
            const result = await window.SupabaseDB.createNews(newsData);
            if (result) {
                supabaseSuccess = true;
                showToast('News article created successfully!');
                // Refresh news list
                await loadNewsFromSupabase();
                renderNewsList();
                closeCreateNewsModal();
                return;
            }
        } catch (error) {
            console.error('Supabase error, falling back to local storage:', error);
            // Continue to local fallback
        }
    }
    
    // Fallback to local storage if Supabase failed or is not available
    if (!supabaseSuccess) {
        try {
            const newNews = {
                id: generateId(),
                title: newsData.title,
                description: newsData.description,
                content: newsData.content,
                date: new Date().toLocaleDateString('en-US', { 
                    year: 'numeric', 
                    month: 'short', 
                    day: 'numeric' 
                }),
                image: newsData.image_url || 'public/hero-image.jpg',
                createdBy: newsData.created_by,
                createdAt: new Date().toISOString(),
                published: newsData.published
            };
            
            AppState.news.unshift(newNews);
            renderNewsList();
            closeCreateNewsModal();
            showToast('News article created successfully! (Local storage)');
            
        } catch (error) {
            console.error('Error creating news locally:', error);
            showToast('Error creating news article', 'error');
        }
    }
}

async function loadNewsFromSupabase() {
    try {
        if (window.SupabaseDB) {
            const supabaseNews = await window.SupabaseDB.getNews();
            if (supabaseNews && supabaseNews.length > 0) {
                AppState.news = supabaseNews.map(item => ({
                    id: item.id,
                    title: item.title,
                    description: item.content.substring(0, 150) + '...',
                    content: item.content,
                    date: new Date(item.created_at).toLocaleDateString('en-US', { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                    }),
                    image: item.image_url || 'public/hero-image.jpg',
                    createdBy: item.author_id,
                    createdAt: item.created_at,
                    published: item.published
                }));
            }
        }
    } catch (error) {
        console.error('Error loading news from Supabase:', error);
    }
}

function editNews(newsId) {
    const newsItem = AppState.news.find(n => n.id === newsId);
    if (!newsItem) {
        showToast('News article not found', 'error');
        return;
    }
    
    openEditNewsModal(newsItem);
}

function openEditNewsModal(newsItem) {
    const modal = document.getElementById('edit-news-modal');
    if (!modal) {
        showToast('Edit news modal not found', 'error');
        return;
    }
    
    // Populate form fields with news data
    document.getElementById('edit-news-title').value = newsItem.title || '';
    document.getElementById('edit-news-content').value = newsItem.content || '';
    document.getElementById('edit-news-published').checked = newsItem.published || false;
    
    // Store news ID for form submission
    modal.dataset.newsId = newsItem.id;
    
    // Show modal
    modal.style.display = 'flex';
    
    // Set up form handler
    const form = document.getElementById('edit-news-form');
    if (form) {
        form.onsubmit = handleEditNews;
    }
}

function closeEditNewsModal() {
    const modal = document.getElementById('edit-news-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('edit-news-form').reset();
        delete modal.dataset.newsId;
    }
}

async function handleEditNews(event) {
    event.preventDefault();
    const modal = document.getElementById('edit-news-modal');
    const newsId = modal.dataset.newsId;
    
    if (!newsId) {
        showToast('News ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const title = formData.get('title');
    const content = formData.get('content');
    const published = formData.get('published') === 'on';
    const imageFile = formData.get('image');
    
    // Validate required fields
    if (!title || !content) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Handle image upload (only if a new image is selected)
    let imageUrl = null;
    if (imageFile && imageFile.size > 0) {
        try {
            imageUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(imageFile);
            });
        } catch (error) {
            console.error('Error reading image file:', error);
            showToast('Error processing image file', 'error');
            return;
        }
    }
    
    // Find and update the news item
    const newsIndex = AppState.news.findIndex(n => n.id === newsId);
    if (newsIndex === -1) {
        showToast('News article not found', 'error');
        return;
    }
    
    // Update news data (keep existing image if no new image uploaded)
    const updatedNews = {
        ...AppState.news[newsIndex],
        title: title,
        description: content.substring(0, 150) + (content.length > 150 ? '...' : ''),
        content: content,
        published: published
    };
    
    // Only update image if a new one was uploaded
    if (imageUrl) {
        updatedNews.image = imageUrl;
    }
    
    let supabaseSuccess = false;
    
    // Try to update in Supabase first
    if (window.SupabaseDB) {
        try {
            const supabaseData = {
                title: title,
                description: updatedNews.description,
                content: content,
                published: published
            };
            
            // Only include image_url if a new image was uploaded
            if (imageUrl) {
                supabaseData.image_url = imageUrl;
            }
            
            const result = await window.SupabaseDB.updateNews(newsId, supabaseData);
            if (result) {
                supabaseSuccess = true;
                showToast('News article updated successfully!');
                // Refresh news list
                await loadNewsFromSupabase();
                renderNewsList();
                closeEditNewsModal();
                return;
            }
        } catch (error) {
            console.error('Supabase error, falling back to local storage:', error);
            // Continue to local fallback
        }
    }
    
    // Fallback to local storage if Supabase failed or is not available
    if (!supabaseSuccess) {
        try {
            AppState.news[newsIndex] = updatedNews;
            renderNewsList();
            closeEditNewsModal();
            showToast('News article updated successfully! (Local storage)');
            
        } catch (error) {
            console.error('Error updating news locally:', error);
            showToast('Error updating news article', 'error');
        }
    }
}

function deleteNews(newsId) {
    if (confirm('Are you sure you want to delete this news item?')) {
        AppState.news = AppState.news.filter(n => n.id !== newsId);
        renderNewsList();
        showToast('News deleted successfully');
    }
}

// Edit Task Functions
function editTask(taskId) {
    const task = AppState.tasks.find(t => t.id === taskId);
    if (!task) {
        showToast('Task not found', 'error');
        return;
    }
    
    openEditTaskModal(task);
}

function openEditTaskModal(task) {
    const modal = document.getElementById('edit-task-modal');
    if (!modal) {
        showToast('Edit task modal not found', 'error');
        return;
    }
    
    // Populate form fields with task data
    document.getElementById('edit-task-title').value = task.title || '';
    document.getElementById('edit-task-description').value = task.description || '';
    document.getElementById('edit-task-assignee').value = task.internId || '';
    document.getElementById('edit-task-priority').value = task.priority || 'medium';
    document.getElementById('edit-task-status').value = task.status || 'pending';
    
    // Format datetime for input
    if (task.deadline) {
        const date = new Date(task.deadline);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        document.getElementById('edit-task-due-date').value = `${year}-${month}-${day}T${hours}:${minutes}`;
    }
    
    // Populate assignee options
    const select = document.getElementById('edit-task-assignee');
    if (select) {
        select.innerHTML = '<option value="">Select an intern</option>' +
            AppState.interns.map(intern => 
                `<option value="${intern.id}" ${intern.id === task.internId ? 'selected' : ''}>${intern.name} (${intern.email})</option>`
            ).join('');
    }
    
    // Store task ID for form submission
    modal.dataset.taskId = task.id;
    
    // Show modal
    modal.style.display = 'flex';
    
    // Set up form handler
    const form = document.getElementById('edit-task-form');
    if (form) {
        form.onsubmit = handleEditTask;
    }
}

function closeEditTaskModal() {
    const modal = document.getElementById('edit-task-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('edit-task-form').reset();
        delete modal.dataset.taskId;
    }
}

function handleEditTask(event) {
    event.preventDefault();
    const modal = document.getElementById('edit-task-modal');
    const taskId = modal.dataset.taskId;
    
    if (!taskId) {
        showToast('Task ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    
    // Find and update the task
    const taskIndex = AppState.tasks.findIndex(t => t.id === taskId);
    if (taskIndex === -1) {
        showToast('Task not found', 'error');
        return;
    }
    
    // Update task data
    AppState.tasks[taskIndex] = {
        ...AppState.tasks[taskIndex],
        title: formData.get('title'),
        description: formData.get('description'),
        internId: formData.get('assignedTo'),
        priority: formData.get('priority'),
        status: formData.get('status'),
        deadline: formData.get('dueDate')
    };
    
    renderTasksList();
    updateAdminStats();
    closeEditTaskModal();
    showToast('Task updated successfully!');
}

// CSV Report Download Functions
function downloadAttendanceReport() {
    // Generate CSV data
    const headers = ['Intern Name', 'Email', 'Date', 'Status', 'Check In Time'];
    const rows = AppState.attendance.map(record => {
        const intern = AppState.interns.find(i => i.id === record.internId);
        return [
            intern?.name || 'Unknown',
            intern?.email || 'N/A',
            record.date,
            record.status,
            record.checkInTime || 'N/A'
        ];
    });
    
    downloadCSV('attendance_report.csv', headers, rows);
}

function downloadInternProfileReport() {
    // Generate CSV data
    const headers = ['Name', 'Email', 'Phone', 'University', 'Program', 'Skills', 'Status', 'Start Date', 'End Date'];
    const rows = AppState.interns.map(intern => [
        intern.name,
        intern.email,
        intern.phone || 'N/A',
        intern.university,
        intern.program,
        intern.skills.join('; '),
        intern.status,
        intern.startDate,
        intern.endDate
    ]);
    
    downloadCSV('intern_profiles.csv', headers, rows);
}

function downloadPerformanceReport() {
    // Generate CSV data
    const headers = ['Intern Name', 'Email', 'Total Tasks', 'Completed Tasks', 'In Progress', 'Pending', 'Completion Rate %'];
    const rows = AppState.interns.map(intern => {
        const internTasks = AppState.tasks.filter(t => t.internId === intern.id);
        const completed = internTasks.filter(t => t.status === 'completed').length;
        const inProgress = internTasks.filter(t => t.status === 'in-progress').length;
        const pending = internTasks.filter(t => t.status === 'pending').length;
        const completionRate = internTasks.length > 0 ? ((completed / internTasks.length) * 100).toFixed(1) : '0';
        
        return [
            intern.name,
            intern.email,
            internTasks.length,
            completed,
            inProgress,
            pending,
            completionRate
        ];
    });
    
    downloadCSV('performance_report.csv', headers, rows);
}

function downloadCSV(filename, headers, rows) {
    // Create CSV content
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');
    
    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    showToast(`${filename} downloaded successfully!`);
}

// Intern Dashboard Functions
function initializeInternDashboard() {
    updateInternStats();
    renderInternRecentTasks();
    renderInternPerformance();
    setupInternTabs();
    renderInternTasksList();
    renderInternSubmissions();
    renderInternAttendanceSummary();
    renderInternPersonalInfo();
    renderInternDetails();
}

function updateInternStats() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'intern') return;
    
    const myTasks = AppState.tasks.filter(t => t.internId === AppState.currentUser.id);
    const completedTasks = myTasks.filter(t => t.status === 'completed').length;
    const inProgressTasks = myTasks.filter(t => t.status === 'in-progress').length;
    const pendingTasks = myTasks.filter(t => t.status === 'pending').length;
    
    document.getElementById('intern-total-tasks').textContent = myTasks.length;
    document.getElementById('intern-completed-tasks').textContent = completedTasks;
    document.getElementById('intern-progress-tasks').textContent = inProgressTasks;
    document.getElementById('intern-pending-tasks').textContent = pendingTasks;
    
    // Update welcome message
    const currentIntern = AppState.interns.find(i => i.id === AppState.currentUser.id);
    if (currentIntern) {
        document.getElementById('intern-welcome').textContent = `Welcome back, ${currentIntern.name}! 👋`;
    }
}

function renderInternRecentTasks() {
    const recentTasksContainer = document.getElementById('intern-recent-tasks');
    if (!recentTasksContainer || !AppState.currentUser) return;
    
    const myTasks = AppState.tasks.filter(t => t.internId === AppState.currentUser.id).slice(0, 3);
    
    recentTasksContainer.innerHTML = myTasks.map(task => {
        const statusVariant = task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : '';
        
        return `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.5rem; border: 1px solid var(--border); border-radius: calc(var(--radius) - 2px); margin-bottom: 0.75rem;">
                <div>
                    <p style="font-weight: 500; font-size: 0.875rem;">${task.title}</p>
                    <p style="font-size: 0.75rem; color: var(--muted-foreground);">Due: ${formatDate(task.deadline)}</p>
                </div>
                ${createBadge(task.status, statusVariant)}
            </div>
        `;
    }).join('');
}

function renderInternPerformance() {
    const performanceContainer = document.getElementById('intern-performance');
    if (!performanceContainer || !AppState.currentUser) return;
    
    const myTasks = AppState.tasks.filter(t => t.internId === AppState.currentUser.id);
    const completedTasks = myTasks.filter(t => t.status === 'completed').length;
    const myFeedback = AppState.feedback.filter(f => f.internId === AppState.currentUser.id);
    
    const completionRate = myTasks.length > 0 ? ((completedTasks / myTasks.length) * 100).toFixed(1) : 0;
    const averageRating = myFeedback.length > 0 ? 
        (myFeedback.reduce((sum, f) => sum + f.rating, 0) / myFeedback.length).toFixed(1) : 'N/A';
    
    performanceContainer.innerHTML = `
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem;">
            <span>Task Completion Rate</span>
            <span style="font-weight: 500;">${completionRate}%</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.75rem;">
            <span>Average Rating</span>
            <span style="font-weight: 500;">${averageRating}</span>
        </div>
        <div style="display: flex; justify-content: space-between;">
            <span>Feedback Count</span>
            <span style="font-weight: 500;">${myFeedback.length}</span>
        </div>
    `;
}

function setupInternTabs() {
    const navButtons = document.querySelectorAll('#intern-dashboard .nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.dataset.tab;
            switchInternTab(tabId);
        });
    });
}

function switchInternTab(tabId) {
    // Update nav buttons
    document.querySelectorAll('#intern-dashboard .nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    
    // Update tab content
    document.querySelectorAll('#intern-dashboard .tab-content').forEach(content => {
        content.classList.toggle('active', content.id === `${tabId}-tab`);
    });
}

function renderInternTasksList() {
    const tasksListContainer = document.getElementById('intern-tasks-list');
    if (!tasksListContainer || !AppState.currentUser) return;
    
    const myTasks = AppState.tasks.filter(t => t.internId === AppState.currentUser.id);
    
    if (myTasks.length === 0) {
        tasksListContainer.innerHTML = '<div class="empty-state">No tasks assigned yet</div>';
        return;
    }
    
    tasksListContainer.innerHTML = myTasks.map(task => {
        const statusVariant = task.status === 'completed' ? 'success' : task.status === 'in-progress' ? 'warning' : '';
        
        // Check if there's a submission for this task
        const submission = AppState.submissions.find(s => 
            s.taskId === task.id && s.internId === AppState.currentUser.id
        );
        
        return `
            <div class="item-card">
                <div style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem;">
                        <div>
                            <h3 style="font-size: 1.125rem; font-weight: 600; margin-bottom: 0.5rem;">${task.title}</h3>
                            <p style="color: var(--muted-foreground); margin-bottom: 0.5rem;">${task.description}</p>
                            <p style="font-size: 0.875rem;"><strong>Deadline:</strong> ${formatDate(task.deadline)}</p>
                            ${submission ? `
                                <p style="font-size: 0.875rem; margin-top: 0.5rem;">
                                    <strong>Submitted:</strong> ${formatDate(submission.submittedAt)}
                                </p>
                            ` : ''}
                        </div>
                        ${createBadge(task.status, statusVariant)}
                    </div>
                    <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                        ${task.status === 'pending' ? `
                            <button class="btn btn-sm" onclick="startTask('${task.id}')">Start Task</button>
                        ` : ''}
                        ${task.status === 'in-progress' ? `
                            <button class="btn btn-sm" onclick="submitTask('${task.id}')">
                                <i data-lucide="upload"></i>
                                Submit Assignment
                            </button>
                            <button class="btn btn-outline btn-sm" onclick="completeTask('${task.id}')">Mark Complete</button>
                        ` : ''}
                        ${task.status === 'completed' && submission ? `
                            <button class="btn btn-primary btn-sm" onclick="submitTask('${task.id}')">
                                <i data-lucide="edit-3"></i>
                                Edit Submission
                            </button>
                            ${submission.fileUrl ? `
                                <button class="btn btn-outline btn-sm" onclick="downloadSubmission('${submission.id}')">
                                    <i data-lucide="download"></i>
                                    Download
                                </button>
                            ` : ''}
                            ${submission.link ? `
                                <a href="${submission.link}" target="_blank" class="btn btn-outline btn-sm">
                                    <i data-lucide="external-link"></i>
                                    Open Link
                                </a>
                            ` : ''}
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderInternAttendanceSummary() {
    const summaryContainer = document.getElementById('intern-attendance-summary');
    if (!summaryContainer || !AppState.currentUser) return;
    
    const myAttendance = AppState.attendance.filter(a => a.internId === AppState.currentUser.id);
    const presentDays = myAttendance.filter(a => a.status === 'present').length;
    const lateDays = myAttendance.filter(a => a.status === 'late').length;
    const absentDays = myAttendance.filter(a => a.status === 'absent').length;
    
    let html = `
        <h4 style="margin-bottom: 1rem;">Summary</h4>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Total Days</span>
            <span style="font-weight: 500;">${myAttendance.length}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Present</span>
            <span style="font-weight: 500; color: var(--success);">${presentDays}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
            <span>Late</span>
            <span style="font-weight: 500; color: var(--warning);">${lateDays}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
            <span>Absent</span>
            <span style="font-weight: 500; color: var(--destructive);">${absentDays}</span>
        </div>
    `;
    
    // Show attendance history
    if (myAttendance.length > 0) {
        html += '<h4 style="margin-top: 2rem; margin-bottom: 1rem;">Attendance History</h4>';
        
        // Sort attendance by timestamp (most recent first)
        const sortedAttendance = [...myAttendance].sort((a, b) => {
            return (b.timestamp || 0) - (a.timestamp || 0);
        });
        
        html += '<div style="display: grid; gap: 0.75rem;">';
        html += sortedAttendance.map(record => {
            const statusColor = record.status === 'present' ? 'var(--success)' : 
                              record.status === 'late' ? 'var(--warning)' : 'var(--destructive)';
            
            return `
                <div style="padding: 0.75rem; border: 1px solid var(--border); border-radius: var(--radius); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <p style="font-weight: 500; font-size: 0.875rem;">${record.date}</p>
                        <p style="font-size: 0.75rem; color: var(--muted-foreground);">${record.dateTime || record.checkInTime}</p>
                    </div>
                    <span style="padding: 0.25rem 0.75rem; border-radius: var(--radius); background-color: ${statusColor}; color: white; font-weight: 500; font-size: 0.75rem; text-transform: capitalize;">
                        ${record.status}
                    </span>
                </div>
            `;
        }).join('');
        html += '</div>';
    } else {
        html += '<p style="text-align: center; color: var(--muted-foreground); margin-top: 2rem;">No attendance records yet.</p>';
    }
    
    summaryContainer.innerHTML = html;
}

function renderInternPersonalInfo() {
    const personalInfoContainer = document.getElementById('intern-personal-info');
    if (!personalInfoContainer || !AppState.currentUser) return;
    
    const currentIntern = AppState.interns.find(i => i.id === AppState.currentUser.id);
    if (!currentIntern) return;
    
    const profileImage = currentIntern.profileImage || 'public/placeholder.svg';
    
    personalInfoContainer.innerHTML = `
        <div style="text-align: center; margin-bottom: 1.5rem;">
            <img src="${profileImage}" alt="Profile Photo" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 2px solid var(--border);">
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Name</label>
            <p>${currentIntern.name}</p>
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Email</label>
            <p>${currentIntern.email}</p>
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Phone</label>
            <p>${currentIntern.phone || 'Not provided'}</p>
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">University</label>
            <p>${currentIntern.university || 'Not provided'}</p>
        </div>
        <div style="margin-bottom: 1.5rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Program</label>
            <p>${currentIntern.program || 'Not provided'}</p>
        </div>
        <button class="btn btn-primary" onclick="editProfile()">
            <i data-lucide="edit"></i>
            Update Profile
        </button>
    `;
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderInternDetails() {
    const detailsContainer = document.getElementById('intern-details');
    if (!detailsContainer || !AppState.currentUser) return;
    
    const currentIntern = AppState.interns.find(i => i.id === AppState.currentUser.id);
    if (!currentIntern) return;
    
    detailsContainer.innerHTML = `
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Status</label>
            <div>${createBadge(currentIntern.status, currentIntern.status === 'active' ? 'success' : 'secondary')}</div>
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Start Date</label>
            <p>${formatDate(currentIntern.startDate)}</p>
        </div>
        <div style="margin-bottom: 0.75rem;">
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">End Date</label>
            <p>${formatDate(currentIntern.endDate)}</p>
        </div>
        <div>
            <label style="font-size: 0.875rem; font-weight: 500; display: block; margin-bottom: 0.25rem;">Skills</label>
            <div style="display: flex; flex-wrap: wrap; gap: 0.25rem;">
                ${currentIntern.skills.map(skill => createBadge(skill, 'secondary')).join('')}
            </div>
        </div>
    `;
}

// Intern Action Functions
function startTask(taskId) {
    const task = AppState.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = 'in-progress';
        renderInternTasksList();
        updateInternStats();
        showToast('Task started successfully');
    }
}

function submitTask(taskId) {
    const task = AppState.tasks.find(t => t.id === taskId);
    if (!task) {
        showToast('Task not found', 'error');
        return;
    }
    
    // Check if there's already a submission for this task
    const existingSubmission = AppState.submissions.find(s => 
        s.taskId === taskId && s.internId === AppState.currentUser?.id
    );
    
    openSubmitTaskModal(task, existingSubmission);
}

function openSubmitTaskModal(task, existingSubmission = null) {
    const modal = document.getElementById('submit-task-modal');
    if (!modal) {
        showToast('Submit task modal not found', 'error');
        return;
    }
    
    const form = document.getElementById('submit-task-form');
    if (!form) return;
    
    // Reset form
    form.reset();
    
    // Store task ID and submission ID if editing
    modal.dataset.taskId = task.id;
    if (existingSubmission) {
        modal.dataset.submissionId = existingSubmission.id;
        modal.dataset.isEdit = 'true';
        
        // Pre-fill form with existing data
        if (existingSubmission.link) {
            document.getElementById('submission-url').value = existingSubmission.link;
        }
        if (existingSubmission.note) {
            document.getElementById('submission-notes').value = existingSubmission.note;
        }
        
        // Update modal title
        modal.querySelector('.modal-header h3').textContent = 'Edit Submission';
    } else {
        delete modal.dataset.submissionId;
        delete modal.dataset.isEdit;
        modal.querySelector('.modal-header h3').textContent = 'Submit Assignment';
    }
    
    // Show modal
    modal.style.display = 'flex';
    
    // Set up form handler
    form.onsubmit = handleSubmitTask;
}

function closeSubmitTaskModal() {
    const modal = document.getElementById('submit-task-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('submit-task-form').reset();
        delete modal.dataset.taskId;
    }
}
/**
async function handleSubmitTask(event) {
    event.preventDefault();
    const modal = document.getElementById('submit-task-modal');
    const taskId = modal.dataset.taskId;
    const isEdit = modal.dataset.isEdit === 'true';
    const submissionId = modal.dataset.submissionId;
    
    if (!taskId) {
        showToast('Task ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const file = formData.get('file');
    const url = formData.get('url');
    const notes = formData.get('notes');
    
    if ((!file || file.size === 0) && !url) {
        showToast('Please upload a file OR provide a link', 'error');
        return;
    }
    
    const task = AppState.tasks.find(t => t.id === taskId);
    if (!task) {
        showToast('Task not found', 'error');
        return;
    }
    
    let fileUrl = null;
    let fileName = null;
    let isFile = false;
    
    if (file && file.size > 0) {
        try {
            fileUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            fileName = file.name;
            isFile = true;
        } catch (error) {
            console.error('Error reading file:', error);
            showToast('Error processing file', 'error');
            return;
        }
    }
    
    if (isEdit && submissionId) {
        const submissionIndex = AppState.submissions.findIndex(s => s.id === submissionId);
        if (submissionIndex !== -1) {
            AppState.submissions[submissionIndex] = {
                ...AppState.submissions[submissionIndex],
                fileUrl: isFile ? fileUrl : null,
                fileName: isFile ? fileName : null,
                link: !isFile ? url : null,
                note: notes || '',
                updatedAt: new Date().toISOString()
            };
            showToast('Submission updated successfully!');
        }
    } else {
        const submission = {
            id: generateId(),
            internId: AppState.currentUser?.id,
            internName: AppState.currentUser?.name,
            taskId: task.id,
            taskTitle: task.title,
            fileUrl: isFile ? fileUrl : null,
            fileName: isFile ? fileName : null,
            link: !isFile ? url : null,
            note: notes || '',
            submittedAt: new Date().toISOString(),
            status: 'pending'
        };
        AppState.submissions.push(submission);
        task.status = 'completed';
        task.submittedAt = new Date().toISOString();
        showToast('Assignment submitted successfully!');
    }
    
    AppState.saveDashboardData();
    renderInternTasksList();
    renderInternSubmissions();
    updateInternStats();
    closeSubmitTaskModal();
}
*/

async function handleSubmitTask(event) {
    event.preventDefault();
    const modal = document.getElementById('submit-task-modal');
    const taskId = modal.dataset.taskId;
    const isEdit = modal.dataset.isEdit === 'true';
    const submissionId = modal.dataset.submissionId;
    
    if (!taskId) {
        showToast('Task ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const file = formData.get('file');
    const url = formData.get('url');
    const notes = formData.get('notes');
    
    // Validate: at least one of file OR url must be provided
    if ((!file || file.size === 0) && !url) {
        showToast('Please upload a file OR provide a link', 'error');
        return;
    }
    
    const task = AppState.tasks.find(t => t.id === taskId);
    if (!task) {
        showToast('Task not found', 'error');
        return;
    }
    
    let fileUrl = null;
    let fileName = null;
    
    // Handle file upload if provided
    if (file && file.size > 0) {
        try {
            fileUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            fileName = file.name;
        } catch (error) {
            console.error('Error reading file:', error);
            showToast('Error processing file', 'error');
            return;
        }
    }
    
    if (isEdit && submissionId) {
        // Update existing submission
        const submissionIndex = AppState.submissions.findIndex(s => s.id === submissionId);
        if (submissionIndex !== -1) {
            const existing = AppState.submissions[submissionIndex];
            AppState.submissions[submissionIndex] = {
                ...existing,
                fileUrl: fileUrl || existing.fileUrl,
                fileName: fileName || existing.fileName,
                link: url || existing.link,
                note: notes || '',
                updatedAt: new Date().toISOString()
            };
            showToast('Submission updated successfully!');
        }
    } else {
        // Create new submission
        const submission = {
            id: generateId(),
            internId: AppState.currentUser?.id,
            internName: AppState.currentUser?.name,
            taskId: task.id,
            taskTitle: task.title,
            fileUrl: fileUrl,
            fileName: fileName,
            link: url || null,
            note: notes || '',
            submittedAt: new Date().toISOString(),
            status: 'pending'
        };
        AppState.submissions.push(submission);
        task.status = 'completed';
        task.submittedAt = new Date().toISOString();
        showToast('Assignment submitted successfully!');
    }
    
    AppState.saveDashboardData();
    renderInternTasksList();
    updateInternStats();
    closeSubmitTaskModal();
}

function renderSubmissionsList() {
    const submissionsList = document.getElementById('submissions-list');
    if (!submissionsList) return;
    
    if (AppState.submissions.length === 0) {
        submissionsList.innerHTML = '<p style="text-align: center; color: var(--muted-foreground); padding: 2rem;">No submissions yet.</p>';
        return;
    }
    
    submissionsList.innerHTML = AppState.submissions.map(submission => `
        <div class="item-card">
            <div class="item-header">
                <div class="item-info">
                    <h3>${submission.taskTitle}</h3>
                    <p><strong>Intern:</strong> ${submission.internName}</p>
                    <p><strong>Submitted:</strong> ${new Date(submission.submittedAt).toLocaleString()}</p>
                    ${submission.note ? `<p style="margin-top: 0.5rem;"><strong>Note:</strong> ${submission.note}</p>` : ''}
                </div>
                <div class="item-actions">
                    ${submission.fileUrl ? `
                        <button class="btn btn-primary btn-sm" onclick="downloadSubmission('${submission.id}')">
                            <i data-lucide="download"></i>
                            Download File
                        </button>
                    ` : ''}
                    ${submission.link ? `
                        <a href="${submission.link}" target="_blank" class="btn btn-primary btn-sm">
                            <i data-lucide="external-link"></i>
                            Open Link
                        </a>
                    ` : ''}
                    <button class="btn btn-outline btn-sm" onclick="markSubmissionReviewed('${submission.id}')">
                        Mark Reviewed
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function renderInternSubmissions() {
    const submissionsContainer = document.getElementById('intern-submissions-list');
    if (!submissionsContainer || !AppState.currentUser) return;
    
    const mySubmissions = AppState.submissions.filter(s => s.internId === AppState.currentUser.id);
    
    if (mySubmissions.length === 0) {
        submissionsContainer.innerHTML = '<p style="text-align: center; color: var(--muted-foreground); padding: 2rem;">You haven\'t submitted any assignments yet.</p>';
        return;
    }
    
    submissionsContainer.innerHTML = mySubmissions.map(submission => {
        const task = AppState.tasks.find(t => t.id === submission.taskId);
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <div class="item-info">
                        <h3>${submission.taskTitle}</h3>
                        <p><strong>Submitted:</strong> ${new Date(submission.submittedAt).toLocaleString()}</p>
                        ${submission.updatedAt ? `<p><strong>Updated:</strong> ${new Date(submission.updatedAt).toLocaleString()}</p>` : ''}
                        <p><strong>Status:</strong> ${submission.status === 'reviewed' ? 
                            '<span class="badge badge-success">Reviewed</span>' : 
                            '<span class="badge badge-warning">Pending Review</span>'}</p>
                        ${submission.note ? `<p style="margin-top: 0.5rem;"><strong>Note:</strong> ${submission.note}</p>` : ''}
                    </div>
                    <div class="item-actions">
                        ${submission.fileUrl ? `
                            <button class="btn btn-primary btn-sm" onclick="downloadSubmission('${submission.id}')">
                                <i data-lucide="download"></i>
                                View File
                            </button>
                        ` : ''}
                        ${submission.link ? `
                            <a href="${submission.link}" target="_blank" class="btn btn-primary btn-sm">
                                <i data-lucide="external-link"></i>
                                View Link
                            </a>
                        ` : ''}
                        <button class="btn btn-outline btn-sm" onclick="editSubmission('${submission.id}')">
                            <i data-lucide="edit"></i>
                            Edit Submission
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function downloadSubmission(submissionId) {
    const submission = AppState.submissions.find(s => s.id === submissionId);
    if (!submission || !submission.fileUrl) {
        showToast('File not found', 'error');
        return;
    }
    
    const link = document.createElement('a');
    link.href = submission.fileUrl;
    link.download = submission.fileName || 'submission';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Download started!');
}

function markSubmissionReviewed(submissionId) {
    const submission = AppState.submissions.find(s => s.id === submissionId);
    if (submission) {
        submission.status = 'reviewed';
        AppState.saveDashboardData();
        renderSubmissionsList();
        showToast('Marked as reviewed');
    }
}


function completeTask(taskId) {
    const task = AppState.tasks.find(t => t.id === taskId);
    if (task) {
        task.status = 'completed';
        task.completedAt = new Date().toISOString();
        renderInternTasksList();
        updateInternStats();
        showToast('Task marked as completed');
    }
}

function checkIn() {
    if (!AppState.currentUser) return;
    
    const attendance = {
        id: generateId(),
        internId: AppState.currentUser.id,
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        checkInTime: new Date().toLocaleTimeString()
    };
    
    AppState.attendance.push(attendance);
    renderInternAttendanceSummary();
    showToast('Checked in successfully!');
}

function editProfile() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'intern') {
        showToast('Unable to load profile', 'error');
        return;
    }
    
    const currentIntern = AppState.interns.find(i => i.id === AppState.currentUser.id);
    if (!currentIntern) {
        showToast('Intern profile not found', 'error');
        return;
    }
    
    openEditProfileModal(currentIntern);
}

function openEditProfileModal(intern) {
    const modal = document.getElementById('edit-profile-modal');
    
    // Set intern ID to modal for form submission
    modal.dataset.internId = intern.id;
    
    // Fill form with current data
    document.getElementById('edit-profile-name').value = intern.name || '';
    document.getElementById('edit-profile-email').value = intern.email || '';
    document.getElementById('edit-profile-phone').value = intern.phone || '';
    document.getElementById('edit-profile-university').value = intern.university || '';
    document.getElementById('edit-profile-program').value = intern.program || '';
    document.getElementById('edit-profile-skills').value = intern.skills ? intern.skills.join(', ') : '';
    
    // Show modal
    modal.style.display = 'flex';
    
    // Set up form handler
    document.getElementById('edit-profile-form').onsubmit = handleEditProfile;
}

// Notification Management Functions
function createNotification(title, message, recipients = ['all']) {
    const notification = {
        id: generateId(),
        title: title,
        message: message,
        sender: AppState.currentUser?.id,
        senderName: AppState.currentUser?.name,
        recipients: recipients,
        timestamp: new Date().toISOString(),
        readBy: []
    };
    
    AppState.notifications.push(notification);
    localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    
    // Send email notifications to recipients
    sendEmailNotifications(notification);
    
    return notification;
}

// Function to send email notifications to interns
function sendEmailNotifications(notification) {
    // Get list of recipient emails
    let recipientEmails = [];
    
    if (notification.recipients.includes('all')) {
        // Send to all interns
        recipientEmails = AppState.interns.map(intern => intern.email);
    } else {
        // Send to specific interns
        notification.recipients.forEach(recipientId => {
            const intern = AppState.interns.find(i => i.id === recipientId);
            if (intern && intern.email) {
                recipientEmails.push(intern.email);
            }
        });
    }
    
    // For each recipient, send an email notification
    recipientEmails.forEach(email => {
        // In a real application, this would use an email API
        // For this demo, we'll simulate sending by logging to console
        console.log(`Sending email notification to ${email}:`);
        console.log(`Subject: ${notification.title}`);
        console.log(`Message: ${notification.message}`);
        console.log(`From: ${notification.senderName || 'Admin'}`);
        console.log('---');
        
        // In a real application, you would use something like:
        // sendEmail(email, notification.title, notification.message, notification.senderName);
    });
    
    // Show toast notification that emails were sent
    if (recipientEmails.length > 0) {
        showToast(`Email notifications sent to ${recipientEmails.length} intern(s)`, 'success');
    }
}

function deleteNotification(notificationId) {
    AppState.notifications = AppState.notifications.filter(n => n.id !== notificationId);
    localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
}

function markNotificationAsRead(notificationId, userId) {
    const notification = AppState.notifications.find(n => n.id === notificationId);
    if (notification && !notification.readBy.includes(userId)) {
        notification.readBy.push(userId);
        localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    }
}

function getNotificationsForUser(userId) {
    return AppState.notifications.filter(n => {
        return n.recipients.includes('all') || n.recipients.includes(userId);
    });
}


// Admin: Create Notification Modal
function openCreateNotificationModal() {
    const modal = document.getElementById('create-notification-modal');
    if (modal) {
        modal.style.display = 'flex';
        populateNotificationRecipients();
        
        const form = document.getElementById('create-notification-form');
        if (form) {
            form.onsubmit = handleCreateNotification;
        }
    }
}

function closeCreateNotificationModal() {
    const modal = document.getElementById('create-notification-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('create-notification-form').reset();
    }
}

function populateNotificationRecipients() {
    const select = document.getElementById('notification-recipients');
    if (select) {
        select.innerHTML = '<option value="all">All Interns</option>' +
            AppState.interns.map(intern => 
                `<option value="${intern.id}">${intern.name} (${intern.email})</option>`
            ).join('');
    }
}

function handleCreateNotification(event) {
    event.preventDefault();
    const formData = new FormData(event.target);
    const title = formData.get('title');
    const message = formData.get('message');
    const recipientValue = formData.get('recipients');
    
    const recipients = recipientValue === 'all' ? ['all'] : [recipientValue];
    
    createNotification(title, message, recipients);
    closeCreateNotificationModal();
    renderAdminNotifications();
    showToast('Notification sent successfully!');
}

// Admin: Render Notifications List
function renderAdminNotifications() {
    const notificationsList = document.getElementById('admin-notifications-list');
    if (!notificationsList) return;
    
    const adminNotifications = AppState.notifications.filter(n => n.sender === AppState.currentUser?.id);
    
    if (adminNotifications.length === 0) {
        notificationsList.innerHTML = '<p style="text-align: center; color: var(--muted-foreground); padding: 2rem;">No notifications sent yet.</p>';
        return;
    }
    
    notificationsList.innerHTML = adminNotifications.map(notification => {
        const recipientText = notification.recipients.includes('all') 
            ? 'All Interns' 
            : AppState.interns.find(i => i.id === notification.recipients[0])?.name || 'Unknown';
        
        return `
            <div class="item-card">
                <div class="item-header">
                    <div class="item-info">
                        <h3>${notification.title}</h3>
                        <p>${notification.message}</p>
                        <div style="display: flex; gap: 1rem; margin-top: 0.5rem; font-size: 0.875rem; color: var(--muted-foreground);">
                            <span>To: <strong>${recipientText}</strong></span>
                            <span>Sent: <strong>${new Date(notification.timestamp).toLocaleString()}</strong></span>
                            <span>Read by: <strong>${notification.readBy.length} intern(s)</strong></span>
                        </div>
                    </div>
                    <div class="item-actions">
                        <button class="btn btn-outline btn-sm" onclick="deleteNotification('${notification.id}'); renderAdminNotifications();" style="color: var(--destructive);">
                            <i data-lucide="trash-2"></i>
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// Intern: Notification Bell
function updateNotificationBell() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'intern') return;
    
    const bellButton = document.getElementById('notifications-btn');
    if (!bellButton) return;
    
    const unreadCount = getUnreadNotificationsCount(AppState.currentUser.id);
    
    // Remove existing badge if any
    const existingBadge = bellButton.querySelector('.notification-badge');
    if (existingBadge) {
        existingBadge.remove();
    }
    
    // Add badge if there are unread notifications
    if (unreadCount > 0) {
        const badge = document.createElement('span');
        badge.className = 'notification-badge';
        badge.textContent = unreadCount;
        badge.style.cssText = `
            position: absolute;
            top: -5px;
            right: -5px;
            background-color: var(--destructive);
            color: white;
            border-radius: 50%;
            width: 18px;
            height: 18px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 0.7rem;
            font-weight: bold;
        `;
        bellButton.style.position = 'relative';
        bellButton.appendChild(badge);
    }
}

function toggleNotificationDropdown() {
    const dropdown = document.getElementById('notifications-dropdown');
    if (!dropdown) return;
    
    const isVisible = dropdown.style.display === 'block';
    
    if (isVisible) {
        dropdown.style.display = 'none';
    } else {
        dropdown.style.display = 'block';
        renderNotificationDropdown();
    }
}

function renderNotificationDropdown() {
    const dropdown = document.getElementById('notifications-dropdown');
    if (!dropdown || !AppState.currentUser) return;
    
    const userNotifications = getNotificationsForUser(AppState.currentUser.id);
    
    if (userNotifications.length === 0) {
        dropdown.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--muted-foreground);">No notifications</div>';
        return;
    }
    
    dropdown.innerHTML = userNotifications.map(notification => {
        const isRead = notification.readBy.includes(AppState.currentUser.id);
        
        return `
            <div class="notification-item ${isRead ? 'read' : 'unread'}" style="padding: 1rem; border-bottom: 1px solid var(--border); cursor: pointer; ${!isRead ? 'background-color: rgba(59, 130, 246, 0.1);' : ''}" onclick="viewNotification('${notification.id}')">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div style="flex: 1;">
                        <h4 style="font-weight: 600; margin-bottom: 0.25rem;">${notification.title}</h4>
                        <p style="font-size: 0.875rem; color: var(--muted-foreground); margin-bottom: 0.5rem;">${notification.message.substring(0, 60)}${notification.message.length > 60 ? '...' : ''}</p>
                        <span style="font-size: 0.75rem; color: var(--muted-foreground);">${new Date(notification.timestamp).toLocaleString()}</span>
                    </div>
                    <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); deleteNotification('${notification.id}'); renderNotificationDropdown(); updateNotificationBell();" style="color: var(--destructive);">
                        <i data-lucide="x"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function viewNotification(notificationId) {
    const notification = AppState.notifications.find(n => n.id === notificationId);
    if (!notification || !AppState.currentUser) return;
    
    // Mark as read
    markNotificationAsRead(notificationId, AppState.currentUser.id);
    
    // Show full notification modal
    const modal = document.getElementById('view-notification-modal');
    if (modal) {
        document.getElementById('view-notification-title').textContent = notification.title;
        document.getElementById('view-notification-message').textContent = notification.message;
        document.getElementById('view-notification-date').textContent = new Date(notification.timestamp).toLocaleString();
        
        modal.style.display = 'flex';
    }
    
    // Update UI
    toggleNotificationDropdown();
    updateNotificationBell();
}

function closeViewNotificationModal() {
    const modal = document.getElementById('view-notification-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}


function closeEditProfileModal() {
    const modal = document.getElementById('edit-profile-modal');
    if (modal) {
        modal.style.display = 'none';
        document.getElementById('edit-profile-form').reset();
        delete modal.dataset.internId;
    }
}

async function handleEditProfile(event) {
    event.preventDefault();
    const modal = document.getElementById('edit-profile-modal');
    const internId = modal.dataset.internId;
    
    if (!internId) {
        showToast('Profile ID not found', 'error');
        return;
    }
    
    const formData = new FormData(event.target);
    const skillsString = formData.get('skills');
    const skills = skillsString ? skillsString.split(',').map(skill => skill.trim()).filter(skill => skill.length > 0) : [];
    
    // Handle photo upload (optional)
    const photoFile = formData.get('photo');
    let photoUrl = null;
    if (photoFile && photoFile.size > 0) {
        try {
            photoUrl = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = reject;
                reader.readAsDataURL(photoFile);
            });
        } catch (error) {
            console.error('Error reading photo file:', error);
            showToast('Error processing photo file', 'error');
            return;
        }
    }
    
    // Find and update the intern
    const internIndex = AppState.interns.findIndex(i => i.id === internId);
    if (internIndex === -1) {
        showToast('Profile not found', 'error');
        return;
    }
    
    // Update intern data
    const updatedIntern = {
        ...AppState.interns[internIndex],
        name: formData.get('name'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        university: formData.get('university'),
        program: formData.get('program'),
        skills: skills
    };
    
    // Update photo if a new one was uploaded
    if (photoUrl) {
        updatedIntern.profileImage = photoUrl;
    }
    
    // Save the updated intern data
    AppState.interns[internIndex] = updatedIntern;
    
    // Update current user if this is the logged-in intern
    if (AppState.currentUser && AppState.currentUser.id === internId) {
        AppState.currentUser = {
            ...AppState.currentUser,
            name: updatedIntern.name,
            email: updatedIntern.email,
            profileImage: updatedIntern.profileImage
        };
        
        // Update user session in localStorage
        AppState.saveUserSession();
    }
    
    // Update references in other data structures
    AppState.submissions.forEach(submission => {
        if (submission.internId === internId) {
            submission.internName = updatedIntern.name;
        }
    });
    
    // Save all changes to localStorage
    AppState.saveDashboardData();
    
    // Update UI
    updateHeader();
    renderInternPersonalInfo();
    renderInternDetails();
    renderInternTasksList();
    renderInternSubmissions();
    
    // Close modal
    closeEditProfileModal();
    
    showToast('Profile updated successfully!');
}

// Database Schema Functions
function initializeDatabaseSchema() {
    // Schema is already in HTML, just need to set up copy/download functions
}

function copySchema() {
    const schemaText = document.getElementById('sql-schema').textContent;
    navigator.clipboard.writeText(schemaText).then(() => {
        showToast('SQL schema copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy schema', 'error');
    });
}

function downloadSchema() {
    const schemaText = document.getElementById('sql-schema').textContent;
    const blob = new Blob([schemaText], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'internmanagementsystem_schema.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('SQL schema downloaded!');
}

// Notification System Functions
function updateNotificationBell() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'intern') return;
    
    const bellButton = document.getElementById('notifications-btn');
    if (!bellButton) return;
    
    const unreadCount = getUnreadNotificationsCount(AppState.currentUser.id);
    
    // Remove existing badge if any
    const existingBadge = bellButton.querySelector('.notification-badge');
    if (existingBadge) {
        existingBadge.remove();
    }
    
    // Add red dot badge if there are unread notifications
    if (unreadCount > 0) {
        const badge = document.createElement('span');
        badge.className = 'notification-badge';
        badge.style.cssText = `
            position: absolute;
            top: 8px;
            right: 8px;
            background-color: #ef4444;
            color: white;
            border-radius: 50%;
            width: 10px;
            height: 10px;
            display: block;
        `;
        bellButton.style.position = 'relative';
        bellButton.appendChild(badge);
    }
}

function getUnreadNotificationsCount(userId) {
    if (!userId) return 0;
    const userNotifications = AppState.notifications.filter(n => {
        return (n.recipients.includes('all') || n.recipients.includes(userId)) && 
               !n.readBy.includes(userId);
    });
    return userNotifications.length;
}

function toggleNotificationDropdown() {
    const dropdown = document.getElementById('notifications-dropdown');
    if (!dropdown) return;
    
    const isVisible = dropdown.style.display === 'block';
    
    if (isVisible) {
        dropdown.style.display = 'none';
    } else {
        dropdown.style.display = 'block';
        renderNotificationDropdown();
        // Update badge when dropdown opens
        setTimeout(() => updateNotificationBell(), 100);
    }
}

function renderNotificationDropdown() {
    const dropdown = document.getElementById('notifications-dropdown');
    if (!dropdown || !AppState.currentUser) return;
    
    const userNotifications = AppState.notifications.filter(n => {
        return n.recipients.includes('all') || n.recipients.includes(AppState.currentUser.id);
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    if (userNotifications.length === 0) {
        dropdown.innerHTML = '<div style="padding: 1rem; text-align: center; color: var(--muted-foreground);">No notifications</div>';
        return;
    }
    
    dropdown.innerHTML = userNotifications.map(notification => {
        const isRead = notification.readBy.includes(AppState.currentUser.id);
        
        return `
            <div class="notification-item ${isRead ? 'read' : 'unread'}" 
                 style="padding: 1rem; border-bottom: 1px solid var(--border); cursor: pointer; ${!isRead ? 'background-color: rgba(59, 130, 246, 0.1);' : ''}" 
                 onclick="viewNotification('${notification.id}')">
                <div style="display: flex; justify-content: space-between; align-items: start; gap: 0.5rem;">
                    <div style="flex: 1;">
                        <h4 style="font-weight: 600; margin-bottom: 0.25rem; font-size: 0.9rem;">${notification.title}</h4>
                        <p style="font-size: 0.85rem; color: var(--muted-foreground); margin-bottom: 0.5rem;">${notification.message.substring(0, 80)}${notification.message.length > 80 ? '...' : ''}</p>
                        <span style="font-size: 0.75rem; color: var(--muted-foreground);">${new Date(notification.timestamp).toLocaleString()}</span>
                    </div>
                    <button class="btn btn-ghost btn-sm" onclick="event.stopPropagation(); deleteNotificationAndUpdate('${notification.id}');" style="color: var(--destructive); padding: 0.25rem;">
                        <i data-lucide="x" style="width: 16px; height: 16px;"></i>
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

function viewNotification(notificationId) {
    const notification = AppState.notifications.find(n => n.id === notificationId);
    if (!notification || !AppState.currentUser) return;
    
    // Mark as read
    if (!notification.readBy.includes(AppState.currentUser.id)) {
        notification.readBy.push(AppState.currentUser.id);
        localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    }
    
    // Close dropdown
    const dropdown = document.getElementById('notifications-dropdown');
    if (dropdown) {
        dropdown.style.display = 'none';
    }
    
    // Show notification in modal
    const modal = document.getElementById('view-notification-modal');
    if (modal) {
        document.getElementById('view-notification-title').textContent = notification.title;
        document.getElementById('view-notification-message').textContent = notification.message;
        document.getElementById('view-notification-date').textContent = new Date(notification.timestamp).toLocaleString();
        document.getElementById('view-notification-sender').textContent = notification.senderName || 'Admin';
        
        modal.style.display = 'flex';
    }
    
    // Update bell badge
    updateNotificationBell();
}

function closeViewNotificationModal() {
    const modal = document.getElementById('view-notification-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

function deleteNotificationAndUpdate(notificationId) {
    AppState.notifications = AppState.notifications.filter(n => n.id !== notificationId);
    localStorage.setItem('notifications', JSON.stringify(AppState.notifications));
    renderNotificationDropdown();
    updateNotificationBell();
    showToast('Notification deleted');
}

// Resource Management Functions

// Open the upload resource modal
function openUploadResourceModal() {
    const modal = document.getElementById('upload-resource-modal');
    modal.classList.add('show');
    
    // Reset form
    document.getElementById('upload-resource-form').reset();
    
    // Set up form submission handler
    document.getElementById('upload-resource-form').onsubmit = handleUploadResource;
    
    // Initialize Lucide icons in the modal
    lucide.createIcons();
}

// Close the upload resource modal
function closeUploadResourceModal() {
    const modal = document.getElementById('upload-resource-modal');
    modal.classList.remove('show');
}

// Open the edit resource modal
function openEditResourceModal(resourceId) {
    const resource = AppState.documents.find(doc => doc.id === resourceId);
    if (!resource) {
        showToast('Resource not found', 'error');
        return;
    }
    
    const modal = document.getElementById('edit-resource-modal');
    modal.classList.add('show');
    
    // Fill form with resource data
    document.getElementById('edit-resource-id').value = resource.id;
    document.getElementById('edit-resource-title').value = resource.title;
    document.getElementById('edit-resource-description').value = resource.description || '';
    
    // Set up form submission handler
    document.getElementById('edit-resource-form').onsubmit = handleEditResource;
    
    // Initialize Lucide icons in the modal
    lucide.createIcons();
}

// Close the edit resource modal
function closeEditResourceModal() {
    const modal = document.getElementById('edit-resource-modal');
    modal.classList.remove('show');
}

// Handle resource edit
function handleEditResource(event) {
    event.preventDefault();
    
    const resourceId = document.getElementById('edit-resource-id').value;
    const titleInput = document.getElementById('edit-resource-title');
    const descriptionInput = document.getElementById('edit-resource-description');
    const fileInput = document.getElementById('edit-resource-file');
    
    // Validate inputs
    if (!titleInput.value.trim()) {
        showToast('Please enter a resource title', 'error');
        return;
    }
    
    // Find resource in AppState
    const resourceIndex = AppState.documents.findIndex(doc => doc.id === resourceId);
    if (resourceIndex === -1) {
        showToast('Resource not found', 'error');
        return;
    }
    
    // Get the resource
    const resource = AppState.documents[resourceIndex];
    
    // Update title and description
    resource.title = titleInput.value.trim();
    resource.description = descriptionInput.value.trim();
    
    // Check if a new file was uploaded
    if (fileInput.files && fileInput.files.length > 0) {
        const file = fileInput.files[0];
        const reader = new FileReader();
        
        reader.onload = function(e) {
            // Update file data
            resource.fileName = file.name;
            resource.fileType = file.type;
            resource.fileSize = file.size;
            resource.fileUrl = e.target.result;
            
            // Save to localStorage
            AppState.saveDashboardData();
            
            // Close modal
            closeEditResourceModal();
            
            // Refresh resources lists
            renderAdminResourcesList();
            renderInternResourcesList();
            
            showToast('Resource updated successfully', 'success');
        };
        
        reader.onerror = function() {
            showToast('Error reading file', 'error');
        };
        
        // Read file as Data URL
        reader.readAsDataURL(file);
    } else {
        // No new file, just update other fields
        
        // Save to localStorage
        AppState.saveDashboardData();
        
        // Close modal
        closeEditResourceModal();
        
        // Refresh resources lists
        renderAdminResourcesList();
        renderInternResourcesList();
        
        showToast('Resource updated successfully', 'success');
    }
}

// Handle resource upload
function handleUploadResource(event) {
    event.preventDefault();
    
    const titleInput = document.getElementById('resource-title');
    const descriptionInput = document.getElementById('resource-description');
    const fileInput = document.getElementById('resource-file');
    
    // Validate inputs
    if (!titleInput.value.trim()) {
        showToast('Please enter a resource title', 'error');
        return;
    }
    
    if (!fileInput.files || fileInput.files.length === 0) {
        showToast('Please select a file to upload', 'error');
        return;
    }
    
    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        // Create new resource object with the required structure
        const newResource = {
            id: generateId(),
            title: titleInput.value.trim(),
            description: descriptionInput.value.trim(),
            fileName: file.name,
            fileType: file.type,
            fileSize: file.size,
            fileUrl: e.target.result,
            uploadedBy: AppState.currentUser.name || "Admin",
            uploadedAt: new Date().toISOString()
        };
        
        // Add to AppState
        AppState.documents.push(newResource);
        
        // Save to localStorage
        AppState.saveDashboardData();
        
        // Close modal
        closeUploadResourceModal();
        
        // Refresh resources lists
        renderAdminResourcesList();
        renderInternResourcesList();
        
        showToast('Resource uploaded successfully', 'success');
    };
    
    reader.onerror = function() {
        showToast('Error reading file', 'error');
    };
    
    // Read file as Data URL
    reader.readAsDataURL(file);
}

// Delete a resource
function deleteResource(resourceId) {
    if (confirm('Are you sure you want to delete this resource?')) {
        // Find index of resource
        const index = AppState.documents.findIndex(doc => doc.id === resourceId);
        
        if (index !== -1) {
            // Remove from array
            AppState.documents.splice(index, 1);
            
            // Save to localStorage
            AppState.saveDashboardData();
            
            // Refresh resources list
            renderAdminResourcesList();
            
            showToast('Resource deleted successfully', 'success');
        }
    }
}

// Download a resource
function downloadResource(resourceId) {
    const resource = AppState.documents.find(doc => doc.id === resourceId);
    
    if (resource && resource.fileUrl) {
        // Create temporary link
        const link = document.createElement('a');
        link.href = resource.fileUrl;
        link.download = resource.fileName || 'download';
        
        // Append to body, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        showToast('Resource not found', 'error');
    }
}

// Render admin resources list
function renderAdminResourcesList() {
    const resourcesList = document.getElementById('admin-resources-list');
    
    if (!resourcesList) return;
    
    resourcesList.innerHTML = '';
    
    if (AppState.documents.length === 0) {
        resourcesList.innerHTML = '<div class="empty-state">No resources uploaded yet</div>';
        return;
    }
    
    AppState.documents.forEach(resource => {
        const resourceItem = document.createElement('div');
        resourceItem.className = 'item-card';
        
        const fileIcon = getFileIcon(resource.fileType);
        
        resourceItem.innerHTML = `
            <div class="item-header">
                <div class="item-info">
                    <div class="item-icon">${fileIcon}</div>
                    <div class="item-title">${escapeHtml(resource.title)}</div>
                </div>
            </div>
            <div class="item-body">
                ${resource.description ? `<p>${escapeHtml(resource.description)}</p>` : ''}
                <p class="item-meta">
                    <span>File: ${escapeHtml(resource.fileName)}</span>
                    <span>Size: ${formatFileSize(resource.fileSize)}</span>
                </p>
                <p class="item-meta">
                    <span>Uploaded by: ${escapeHtml(resource.uploadedBy)}</span>
                    <span>Date: ${formatDate(resource.uploadDate)}</span>
                </p>
            </div>
            <div class="item-actions">
                <button class="btn btn-sm btn-outline" onclick="downloadResource('${resource.id}')">
                    <i data-lucide="download"></i>
                    Download
                </button>
                <button class="btn btn-sm btn-outline" onclick="openEditResourceModal('${resource.id}')">
                    <i data-lucide="edit"></i>
                    Edit
                </button>
                <button class="btn btn-sm btn-danger" onclick="deleteResource('${resource.id}')">
                    <i data-lucide="trash-2"></i>
                    Delete
                </button>
            </div>
        `;
        
        resourcesList.appendChild(resourceItem);
    });
    
    // Initialize Lucide icons
    lucide.createIcons();
}

// Render intern resources list
function renderInternResourcesList() {
    const resourcesList = document.getElementById('intern-resources-list');
    
    if (!resourcesList) return;
    
    resourcesList.innerHTML = '';
    
    if (AppState.documents.length === 0) {
        resourcesList.innerHTML = '<div class="empty-state">No resources available</div>';
        return;
    }
    
    AppState.documents.forEach(resource => {
        const resourceItem = document.createElement('div');
        resourceItem.className = 'item-card';
        
        const fileIcon = getFileIcon(resource.fileType);
        
        resourceItem.innerHTML = `
            <div class="item-header">
                <div class="item-icon">${fileIcon}</div>
                <div class="item-title">${escapeHtml(resource.title)}</div>
            </div>
            <div class="item-body">
                ${resource.description ? `<p>${escapeHtml(resource.description)}</p>` : ''}
                <p class="item-meta">
                    <span>File: ${escapeHtml(resource.fileName)}</span>
                    <span>Size: ${formatFileSize(resource.fileSize)}</span>
                </p>
                <p class="item-meta">
                    <span>Uploaded by: ${escapeHtml(resource.uploadedBy)}</span>
                    <span>Date: ${formatDate(resource.uploadDate)}</span>
                </p>
            </div>
            <div class="item-actions">
                <button class="btn btn-sm btn-outline" onclick="downloadResource('${resource.id}')">
                    <i data-lucide="download"></i>
                    Download
                </button>
            </div>
        `;
        
        resourcesList.appendChild(resourceItem);
    });
    
    // Initialize Lucide icons
    lucide.createIcons();
}

// Helper function to get appropriate icon based on file type
function getFileIcon(fileType) {
    if (!fileType) return '<i data-lucide="file"></i>';
    
    if (fileType.includes('pdf')) {
        return '<i data-lucide="file-text"></i>';
    } else if (fileType.includes('image')) {
        return '<i data-lucide="image"></i>';
    } else if (fileType.includes('word') || fileType.includes('document')) {
        return '<i data-lucide="file-text"></i>';
    } else if (fileType.includes('excel') || fileType.includes('sheet')) {
        return '<i data-lucide="file-spreadsheet"></i>';
    } else if (fileType.includes('presentation') || fileType.includes('powerpoint')) {
        return '<i data-lucide="file-presentation"></i>';
    } else {
        return '<i data-lucide="file"></i>';
    }
}

// Helper function to format file size
function formatFileSize(bytes) {
    if (!bytes) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Lucide icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Load dashboard data from localStorage first
    AppState.loadDashboardData();
    
    // Check for existing session and restore it
    if (AppState.loadUserSession()) {
        // Session found, navigate to appropriate dashboard
        if (AppState.currentUser.role === 'admin') {
            navigateTo('admin-dashboard');
        } else if (AppState.currentUser.role === 'intern') {
            navigateTo('intern-dashboard');
            // Ensure profile information is rendered
            renderInternPersonalInfo();
            renderInternDetails();
            // Update notification bell for interns
            setTimeout(() => updateNotificationBell(), 500);
        }
    } else {
        // No session found, show landing page
        navigateTo('landing-page');
    }
    
    // Set up form handlers
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', handleAdminLogin);
    }
    
    const adminSignupForm = document.getElementById('admin-signup-form');
    if (adminSignupForm) {
        adminSignupForm.addEventListener('submit', handleAdminSignup);
    }
    
    const internLoginForm = document.getElementById('intern-login-form');
    if (internLoginForm) {
        internLoginForm.addEventListener('submit', handleInternLogin);
    }
    
    const internSignupForm = document.getElementById('intern-signup-form');
    if (internSignupForm) {
        internSignupForm.addEventListener('submit', handleInternSignup);
    }
    
    // Set up modal close handlers for clicking outside modal
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            if (event.target.id === 'create-news-modal') {
                closeCreateNewsModal();
            } else if (event.target.id === 'create-task-modal') {
                closeCreateTaskModal();
            } else if (event.target.id === 'edit-intern-modal') {
                closeEditInternModal();
            }
        }
    });
    
    // Set up logout handler
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Initialize landing page
    initializeLandingPage();
    
    // Set up search functionality
    const internSearch = document.getElementById('intern-search');
    if (internSearch) {
        internSearch.addEventListener('input', function(e) {
            const searchTerm = e.target.value.toLowerCase();
            const filteredInterns = AppState.interns.filter(intern => 
                intern.name.toLowerCase().includes(searchTerm) ||
                intern.email.toLowerCase().includes(searchTerm)
            );
            
            // Re-render interns list with filtered results
            const internsList = document.getElementById('interns-list');
            if (internsList) {
                internsList.innerHTML = filteredInterns.map(intern => `
                    <div class="item-card">
                        <div class="item-header">
                            <div class="item-info">
                                <h3>${intern.name}</h3>
                                <p>${intern.email}</p>
                                <p>${intern.university} - ${intern.program}</p>
                                <div class="skills-list">
                                    ${intern.skills.map(skill => createBadge(skill, 'secondary')).join('')}
                                </div>
                            </div>
                            <div class="item-actions">
                                ${createBadge(intern.status, intern.status === 'active' ? 'success' : 'secondary')}
                                <button class="btn btn-outline btn-sm" onclick="editIntern('${intern.id}')">
                                    <i data-lucide="edit"></i>
                                </button>
                                <button class="btn btn-outline btn-sm" onclick="deleteIntern('${intern.id}')" style="color: var(--destructive);">
                                    <i data-lucide="trash-2"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
                
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            }
        });
    }
});
