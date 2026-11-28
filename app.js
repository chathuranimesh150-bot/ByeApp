// ByeApp — Separated Frontend Logic (app.js)
const DB_NAME = 'ByeAppMediaDB';
const STORE_NAME = 'mediaFiles';
let idb = null;

function initMediaDB() {
    return new Promise((resolve) => {
        if (!window.indexedDB) return resolve(null);
        try {
            const req = indexedDB.open(DB_NAME, 1);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME);
                }
            };
            req.onsuccess = (e) => {
                idb = e.target.result;
                resolve(idb);
            };
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

function saveBlobToIDB(key, blob) {
    return new Promise((resolve) => {
        if (!idb || !blob) return resolve(false);
        try {
            const tx = idb.transaction(STORE_NAME, 'readwrite');
            tx.objectStore(STORE_NAME).put(blob, key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        } catch (e) {
            resolve(false);
        }
    });
}

function getBlobFromIDB(key) {
    return new Promise((resolve) => {
        if (!idb) return resolve(null);
        try {
            const tx = idb.transaction(STORE_NAME, 'readonly');
            const req = tx.objectStore(STORE_NAME).get(key);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = () => resolve(null);
        } catch (e) {
            resolve(null);
        }
    });
}

const runtimeBlobUrls = {};
async function resolveMediaSrc(item) {
    if (!item) return '';
    if (item.mediaUrl) return item.mediaUrl;
    if (item.mediaKey) {
        if (runtimeBlobUrls[item.mediaKey]) return runtimeBlobUrls[item.mediaKey];
        const blob = await getBlobFromIDB(item.mediaKey);
        if (blob) {
            runtimeBlobUrls[item.mediaKey] = URL.createObjectURL(blob);
            return runtimeBlobUrls[item.mediaKey];
        }
    }
    return '';
}

const defaultState = {
    profile: {
        name: 'Chathura Nimesh',
        handle: '@chathura.dev',
        bio: 'Web Developer & Content Creator • Building next-gen social experiences.',
        theme: 'cyan',
        privateAccount: false,
        readReceipts: true,
        enterToSend: true,
        pin: ''
    },
    stories: [
        { id: 's1', author: 'Chathura', avatar: 'CN', text: 'Launching ByeApp Live on GitHub Pages! 🚀', mediaType: 'text' },
        { id: 's2', author: 'Nimal', avatar: 'NP', text: 'Matara sunset vibes 🌅✨', mediaType: 'text' },
        { id: 's3', author: 'Kavindi', avatar: 'KV', text: 'New cricket analysis reel dropping soon 🏏', mediaType: 'text' }
    ],
    posts: [
        {
            id: 'p1',
            type: 'post',
            author: 'Chathura Nimesh',
            avatar: 'CN',
            time: 'Just now',
            caption: 'Welcome to ByeApp! Facebook + WhatsApp + YouTube + Instagram all unified in one fast mobile-first super-app.',
            likes: 24,
            liked: false,
            saved: false,
            comments: [{ user: 'Nimal', text: 'Supiri UI eka machan! 🔥' }]
        },
        {
            id: 'p2',
            type: 'reel',
            author: 'Cricket Pulse LK',
            avatar: 'CP',
            time: '2h ago',
            caption: 'Last-over yorker thriller! 🏏🔥 #Cricket #Reels',
            mediaUrl: '',
            presetGradient: 'linear-gradient(135deg, #065f46, #0284c7)',
            likes: 89,
            liked: true,
            saved: true,
            comments: []
        }
    ],
    videos: [
        {
            id: 'v1',
            title: 'Sri Lanka Coastal Drone & Tech Vlog 4K',
            channel: 'Chathura Creator',
            views: '12.4K views',
            isCanvas: true,
            likes: 340
        },
        {
            id: 'v2',
            title: 'How to Build & Deploy Full Web Apps on GitHub Pages',
            channel: 'Dev Studio LK',
            views: '8.9K views',
            isCanvas: true,
            likes: 215
        }
    ],
    contacts: [
        { id: 'global_room', name: 'Global Community Room', avatar: 'GC', status: 'Live Public Room', isRoom: true },
        { id: 'nimal', name: 'Nimal Perera', avatar: 'NP', status: 'online', isRoom: false },
        { id: 'kavindi', name: 'Kavindi Silva', avatar: 'KV', status: 'last seen today at 2:15 PM', isRoom: false }
    ],
    chats: {
        global_room: [
            { id: 'm1', sender: 'Nimal Perera', text: 'Welcome everyone to ByeApp Global Room! 👋', time: '10:30 AM', out: false },
            { id: 'm2', sender: 'Chathura Nimesh', text: 'Connect Firebase URL or api.php in Settings to chat live across devices!', time: '10:32 AM', out: true }
        ],
        nimal: [
            { id: 'm3', sender: 'Nimal Perera', text: 'Machan app eka GitHub Pages demmada?', time: '11:05 AM', out: false }
        ],
        kavindi: [
            { id: 'm4', sender: 'Kavindi Silva', text: 'Reels upload feature eka lassanai!', time: 'Yesterday', out: false }
        ]
    },
    activeChatId: 'global_room',
    feedFilter: 'all'
};

function loadInitialState() {
    try {
        const raw = localStorage.getItem('byeapp_v3_state');
        if (!raw) return structuredCloneSafe(defaultState);
        const parsed = JSON.parse(raw);
        return {
            ...structuredCloneSafe(defaultState),
            ...parsed,
            profile: { ...defaultState.profile, ...(parsed.profile || {}) },
            stories: Array.isArray(parsed.stories) && parsed.stories.length ? parsed.stories : structuredCloneSafe(defaultState.stories),
            posts: Array.isArray(parsed.posts) ? parsed.posts : structuredCloneSafe(defaultState.posts),
            videos: Array.isArray(parsed.videos) && parsed.videos.length ? parsed.videos : structuredCloneSafe(defaultState.videos),
            contacts: Array.isArray(parsed.contacts) && parsed.contacts.length ? parsed.contacts : structuredCloneSafe(defaultState.contacts),
            chats: parsed.chats && typeof parsed.chats === 'object' ? parsed.chats : structuredCloneSafe(defaultState.chats),
            activeChatId: parsed.activeChatId || 'global_room',
            feedFilter: parsed.feedFilter || 'all'
        };
    } catch (e) {
        return structuredCloneSafe(defaultState);
    }
}

function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
}

let state = loadInitialState();
let firebaseDb = null;
let phpApiUrl = '';
let phpPollTimer = null;
let isCloudConnected = false;
let toastTimer = null;

function saveState() {
    try {
        localStorage.setItem('byeapp_v3_state', JSON.stringify(state));
    } catch (e) {
        console.warn('Storage quota warning:', e);
    }
}

function showToast(msg) {
    const el = document.getElementById('toastEl');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function switchView(viewName) {
    document.querySelectorAll('.view-pane').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-btn, .bottom-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.view === viewName);
    });
    const target = document.getElementById(viewName + '-view');
    if (target) {
        target.classList.add('active');
        target.scrollTop = 0;
    }
    if (viewName === 'chats') {
        renderContacts();
        renderMessages();
    }
    if (viewName === 'pulse') renderStudioStats();
    if (viewName === 'watch') renderWatchSection();
}

function setTheme(themeName) {
    state.profile.theme = themeName;
    if (themeName === 'cyan') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', themeName);
    saveState();
    showToast('Theme updated to ' + themeName.toUpperCase());
}

function savePinLock() {
    const val = document.getElementById('setPinInput').value.trim();
    if (val && !/^\d{4}$/.test(val)) {
        showToast('Enter a valid 4-digit number PIN');
        return;
    }
    state.profile.pin = val;
    saveState();
    showToast(val ? '4-Digit App PIN Enabled' : 'App PIN Removed');
}

function attemptUnlock() {
    const entered = document.getElementById('unlockPinInput').value.trim();
    if (entered === state.profile.pin) {
        document.getElementById('lockScreen').classList.remove('active');
        document.getElementById('unlockPinInput').value = '';
        document.getElementById('pinErrorMsg').textContent = '';
    } else {
        document.getElementById('pinErrorMsg').textContent = 'Incorrect PIN. Try again.';
    }
}

function renderStories() {
    const strip = document.getElementById('storiesStrip');
    let html = `
        <div class="story-card" onclick="openCreateModal('story')">
            <div class="story-ring add-story">
                <div class="story-avatar" style="color:var(--accent);font-size:1.5rem;">+</div>
            </div>
            <span class="story-name">Add Story</span>
        </div>
    `;
    state.stories.forEach(s => {
        html += `
            <div class="story-card" onclick="viewStory('${escapeHtml(s.id)}')">
                <div class="story-ring">
                    <div class="story-avatar">${escapeHtml(s.avatar || 'U')}</div>
                </div>
                <span class="story-name">${escapeHtml(s.author)}</span>
            </div>
        `;
    });
    strip.innerHTML = html;
}

async function viewStory(storyId) {
    const story = state.stories.find(s => s.id === storyId);
    if (!story) return;
    document.getElementById('storyViewerAuthor').textContent = story.author + "'s Story";
    const box = document.getElementById('storyViewerContent');
    const src = await resolveMediaSrc(story);
    if (src && story.mediaType === 'video') {
        box.innerHTML = `<video src="${escapeHtml(src)}" controls playsinline autoplay style="max-width:100%;max-height:360px;border-radius:10px;"></video><p>${escapeHtml(story.text || '')}</p>`;
    } else if (src) {
        box.innerHTML = `<img src="${escapeHtml(src)}" alt="Story media" style="max-width:100%;max-height:360px;border-radius:10px;"><p>${escapeHtml(story.text || '')}</p>`;
    } else {
        box.innerHTML = `<p style="font-size:1.2rem;font-weight:700;">${escapeHtml(story.text)}</p>`;
    }
    document.getElementById('storyViewerModal').classList.add('open');
}

let quickMedia = null;

function handleQuickFile(e, type) {
    const input = e && e.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    const previewUrl = URL.createObjectURL(file);
    quickMedia = { type, file, previewUrl };
    const box = document.getElementById('quickPreviewBox');
    const inner = document.getElementById('quickPreviewInner');
    box.classList.add('show');
    if (type === 'reel') {
        inner.innerHTML = `<video src="${escapeHtml(previewUrl)}" controls playsinline muted></video>`;
    } else {
        inner.innerHTML = `<img src="${escapeHtml(previewUrl)}" alt="Preview">`;
    }
    input.value = '';
}

function clearQuickMedia() {
    quickMedia = null;
    document.getElementById('quickPreviewBox').classList.remove('show');
    document.getElementById('quickPreviewInner').innerHTML = '';
}

async function publishQuickPost() {
    const text = document.getElementById('quickPostText').value.trim();
    if (!text && !quickMedia) {
        showToast('Write something or attach a photo/reel first');
        return;
    }
    const id = 'post_' + Date.now();
    let mediaKey = '';
    let mediaUrl = '';
    let type = 'post';

    if (quickMedia) {
        type = quickMedia.type;
        mediaKey = 'media_' + id;
        await saveBlobToIDB(mediaKey, quickMedia.file);
        runtimeBlobUrls[mediaKey] = quickMedia.previewUrl;

        if (phpApiUrl) {
            const uploadedUrl = await uploadFileToPhp(quickMedia.file);
            if (uploadedUrl) mediaUrl = uploadedUrl;
        }
    }

    const newPost = {
        id,
        type,
        author: state.profile.name,
        avatar: getInitials(state.profile.name),
        time: 'Just now',
        caption: text,
        mediaKey,
        mediaUrl,
        likes: 0,
        liked: false,
        saved: false,
        comments: []
    };
    state.posts.unshift(newPost);
    saveState();
    pushPostToBackend(newPost);

    document.getElementById('quickPostText').value = '';
    clearQuickMedia();
    renderFeed();
    showToast('Published to Feed!');
}

function setFeedFilter(filter, btn) {
    state.feedFilter = filter;
    document.querySelectorAll('.filter-row .chip-btn').forEach(b => {
        b.classList.toggle('active', b === btn || (!btn && b.textContent.toLowerCase().includes(filter)));
    });
    renderFeed();
}

async function renderFeed() {
    const stream = document.getElementById('feedStream');
    let items = state.posts;
    if (state.feedFilter === 'saved') items = items.filter(p => p.saved);
    else if (state.feedFilter !== 'all') items = items.filter(p => p.type === state.feedFilter);

    if (!items.length) {
        stream.innerHTML = `<div class="card" style="text-align:center;color:var(--text-secondary);">No items in this filter yet. Create one above!</div>`;
        return;
    }

    const cardsHtml = await Promise.all(items.map(async (p) => {
        const src = await resolveMediaSrc(p);
        let mediaBlock = '';
        if (src && p.type === 'reel') {
            mediaBlock = `<div class="post-media reel-frame"><video src="${escapeHtml(src)}" controls playsinline loop></video></div>`;
        } else if (src && (p.type === 'photo' || p.type === 'post')) {
            mediaBlock = `<div class="post-media"><img src="${escapeHtml(src)}" alt="Post media" loading="lazy"></div>`;
        } else if (src && p.type === 'video') {
            mediaBlock = `<div class="post-media"><video src="${escapeHtml(src)}" controls playsinline></video></div>`;
        } else if (p.presetGradient) {
            mediaBlock = `<div class="post-media reel-frame" style="background:${escapeHtml(p.presetGradient)};height:260px;display:flex;align-items:center;justify-content:center;padding:20px;text-align:center;font-weight:700;font-size:1.1rem;">🎬 ${escapeHtml(p.caption)}</div>`;
        }

        const commentsHtml = (p.comments || []).map(c =>
            `<div class="comment-item"><strong>${escapeHtml(c.user)}:</strong> ${escapeHtml(c.text)}</div>`
        ).join('');

        return `
            <article class="card">
                <div class="post-header">
                    <div class="post-author">
                        <div class="avatar-circle">${escapeHtml(p.avatar || 'U')}</div>
                        <div class="post-meta">
                            <h4>${escapeHtml(p.author)}</h4>
                            <span>${escapeHtml(p.time)}</span>
                        </div>
                    </div>
                    <span class="badge-type">${escapeHtml(p.type)}</span>
                </div>
                ${p.caption ? `<div class="post-body">${escapeHtml(p.caption)}</div>` : ''}
                ${mediaBlock}
                <div class="post-stats">
                    <span>❤️ ${p.likes || 0} Likes</span>
                    <span>💬 ${(p.comments || []).length} Comments</span>
                </div>
                <div class="post-actions">
                    <button type="button" class="action-btn ${p.liked ? 'liked' : ''}" onclick="toggleLike('${escapeHtml(p.id)}')">❤️ Like</button>
                    <button type="button" class="action-btn" onclick="toggleComments('${escapeHtml(p.id)}')">💬 Comment</button>
                    <button type="button" class="action-btn ${p.saved ? 'saved' : ''}" onclick="toggleSave('${escapeHtml(p.id)}')">🔖 Save</button>
                    <button type="button" class="action-btn" onclick="sharePost('${escapeHtml(p.id)}')">↗ Share</button>
                </div>
                <div class="comments-area" id="comments-${escapeHtml(p.id)}">
                    ${commentsHtml}
                    <div class="comment-form">
                        <input type="text" class="comment-input" id="cinput-${escapeHtml(p.id)}" placeholder="Add a comment..." onkeydown="if(event.key==='Enter') addComment('${escapeHtml(p.id)}')">
                        <button type="button" class="primary-btn" style="padding:6px 14px;" onclick="addComment('${escapeHtml(p.id)}')">Post</button>
                    </div>
                </div>
            </article>
        `;
    }));

    stream.innerHTML = cardsHtml.join('');
}

function toggleLike(id) {
    const post = state.posts.find(p => p.id === id);
    if (!post) return;
    post.liked = !post.liked;
    post.likes = Math.max(0, (post.likes || 0) + (post.liked ? 1 : -1));
    saveState();
    renderFeed();
}

function toggleSave(id) {
    const post = state.posts.find(p => p.id === id);
    if (!post) return;
    post.saved = !post.saved;
    saveState();
    renderFeed();
    showToast(post.saved ? 'Saved to Collection' : 'Removed from Saved');
}

function toggleComments(id) {
    const el = document.getElementById('comments-' + id);
    if (el) el.classList.toggle('open');
}

function addComment(id) {
    const input = document.getElementById('cinput-' + id);
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;
    const post = state.posts.find(p => p.id === id);
    if (!post) return;
    post.comments = post.comments || [];
    post.comments.push({ user: state.profile.name, text });
    saveState();
    renderFeed();
    setTimeout(() => {
        const el = document.getElementById('comments-' + id);
        if (el) el.classList.add('open');
    }, 30);
}

function sharePost() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Post link copied to clipboard!');
}

let createMode = 'post';
let modalFile = null;
let modalPreviewUrl = '';

function openCreateModal(mode = 'post') {
    setCreateMode(mode);
    modalFile = null;
    modalPreviewUrl = '';
    document.getElementById('modalTitleInput').value = '';
    document.getElementById('modalCaptionInput').value = '';
    document.getElementById('modalUrlInput').value = '';
    const fileInput = document.getElementById('modalFileInput');
    if (fileInput) fileInput.value = '';
    document.getElementById('modalPreviewBox').classList.remove('show');
    document.getElementById('modalPreviewInner').innerHTML = '';
    document.getElementById('createModal').classList.add('open');
}

function clearModalMedia() {
    modalFile = null;
    modalPreviewUrl = '';
    const fileInput = document.getElementById('modalFileInput');
    if (fileInput) fileInput.value = '';
    document.getElementById('modalPreviewBox').classList.remove('show');
    document.getElementById('modalPreviewInner').innerHTML = '';
}

function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
}

function setCreateMode(mode) {
    createMode = mode;
    ['post', 'reel', 'video', 'story'].forEach(m => {
        const btn = document.getElementById('mode' + m.charAt(0).toUpperCase() + m.slice(1) + 'Btn');
        if (btn) btn.classList.toggle('active', m === mode);
    });
    document.getElementById('modalTitleInput').style.display = (mode === 'video' || mode === 'reel') ? 'block' : 'none';
}

function handleModalFile(e) {
    const input = e && e.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    modalFile = file;
    modalPreviewUrl = URL.createObjectURL(file);
    const box = document.getElementById('modalPreviewBox');
    const inner = document.getElementById('modalPreviewInner');
    box.classList.add('show');
    if (file.type.startsWith('video/')) {
        inner.innerHTML = `<video src="${escapeHtml(modalPreviewUrl)}" controls playsinline muted></video>`;
    } else {
        inner.innerHTML = `<img src="${escapeHtml(modalPreviewUrl)}" alt="Preview">`;
    }
    input.value = '';
}

function handleModalUrlPreview() {
    const url = document.getElementById('modalUrlInput').value.trim();
    if (!url) return;
    const box = document.getElementById('modalPreviewBox');
    const inner = document.getElementById('modalPreviewInner');
    box.classList.add('show');
    if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
        inner.innerHTML = `<video src="${escapeHtml(url)}" controls playsinline muted></video>`;
    } else {
        inner.innerHTML = `<img src="${escapeHtml(url)}" alt="Preview" onerror="this.style.display='none'">`;
    }
}

async function submitCreatorModal() {
    const title = document.getElementById('modalTitleInput').value.trim();
    const caption = document.getElementById('modalCaptionInput').value.trim();
    let publicUrl = document.getElementById('modalUrlInput').value.trim();

    if (!title && !caption && !modalFile && !publicUrl) {
        showToast('Please add text, a file, or a media URL');
        return;
    }

    const id = 'item_' + Date.now();
    let mediaKey = '';
    let isVideo = false;

    if (modalFile) {
        mediaKey = 'media_' + id;
        isVideo = modalFile.type.startsWith('video/');
        await saveBlobToIDB(mediaKey, modalFile);
        runtimeBlobUrls[mediaKey] = modalPreviewUrl;

        if (phpApiUrl && !publicUrl) {
            const uploadedUrl = await uploadFileToPhp(modalFile);
            if (uploadedUrl) publicUrl = uploadedUrl;
        }
    } else if (publicUrl) {
        isVideo = /\.(mp4|webm|ogg)(\?.*)?$/i.test(publicUrl) || createMode === 'video' || createMode === 'reel';
    }

    if (createMode === 'story') {
        const story = {
            id,
            author: state.profile.name,
            avatar: getInitials(state.profile.name),
            text: caption || title,
            mediaKey,
            mediaUrl: publicUrl,
            mediaType: isVideo ? 'video' : (mediaKey || publicUrl ? 'image' : 'text')
        };
        state.stories.unshift(story);
        saveState();
        renderStories();
        closeModal('createModal');
        showToast('24h Story Added!');
        return;
    }

    if (createMode === 'video') {
        const vid = {
            id,
            title: title || caption || 'Untitled Video',
            channel: state.profile.name,
            views: '1 view • Just now',
            mediaKey,
            mediaUrl: publicUrl,
            isCanvas: !(mediaKey || publicUrl),
            likes: 1
        };
        state.videos.unshift(vid);
        saveState();
        closeModal('createModal');
        switchView('watch');
        playWatchVideo(vid.id);
        showToast('Video published to Watch!');
        return;
    }

    const postObj = {
        id,
        type: createMode === 'reel' ? 'reel' : (mediaKey || publicUrl ? (isVideo ? 'reel' : 'photo') : 'post'),
        author: state.profile.name,
        avatar: getInitials(state.profile.name),
        time: 'Just now',
        caption: title ? `${title} — ${caption}` : caption,
        mediaKey,
        mediaUrl: publicUrl,
        likes: 0,
        liked: false,
        saved: false,
        comments: []
    };
    state.posts.unshift(postObj);
    saveState();
    pushPostToBackend(postObj);
    closeModal('createModal');
    switchView('feed');
    renderFeed();
    showToast('Published!');
}

function renderContacts() {
    const q = (document.getElementById('chatSearchInput').value || '').toLowerCase();
    const list = document.getElementById('contactList');
    const filtered = state.contacts.filter(c => c.name.toLowerCase().includes(q));
    list.innerHTML = filtered.map(c => {
        const msgs = state.chats[c.id] || [];
        const last = msgs[msgs.length - 1];
        return `
            <div class="contact-item ${c.id === state.activeChatId ? 'active' : ''}" onclick="openChatThread('${escapeHtml(c.id)}')">
                <div class="avatar-circle">${escapeHtml(c.avatar)}</div>
                <div class="contact-info">
                    <div class="contact-top">
                        <h4>${escapeHtml(c.name)}</h4>
                        <span>${last ? escapeHtml(last.time) : ''}</span>
                    </div>
                    <div class="contact-last">${last ? escapeHtml(last.text || '📷 Photo') : 'Tap to message'}</div>
                </div>
            </div>
        `;
    }).join('');
}

function selectChatThread(chatId) {
    state.activeChatId = chatId;
    saveState();
    const contact = state.contacts.find(c => c.id === chatId);
    if (contact) {
        document.getElementById('activeChatAvatar').textContent = contact.avatar;
        document.getElementById('activeChatName').textContent = contact.name;
        document.getElementById('activeChatSub').textContent = contact.isRoom && isCloudConnected
            ? '🟢 Live Cloud Room • Synced across users'
            : contact.status;
    }
    renderContacts();
    renderMessages();
}

function openChatThread(chatId) {
    selectChatThread(chatId);
    document.getElementById('chats-view').classList.add('thread-open');
}

function closeMobileChat() {
    document.getElementById('chats-view').classList.remove('thread-open');
}

async function renderMessages() {
    const feed = document.getElementById('messagesFeed');
    if (!feed) return;
    const msgs = state.chats[state.activeChatId] || [];
    const ticks = state.profile.readReceipts ? '✓✓' : '✓';

    const htmlParts = await Promise.all(msgs.map(async m => {
        const isOut = m.out || m.sender === state.profile.name;
        const imgSrc = await resolveMediaSrc(m);
        return `
            <div class="msg-bubble ${isOut ? 'out' : 'in'}">
                ${!isOut ? `<div class="msg-sender">${escapeHtml(m.sender)}</div>` : ''}
                ${imgSrc ? `<img src="${escapeHtml(imgSrc)}" alt="Chat image" style="max-width:220px;border-radius:8px;display:block;margin-bottom:6px;">` : ''}
                ${m.text ? `<div>${escapeHtml(m.text)}</div>` : ''}
                <div class="msg-meta">${escapeHtml(m.time)} ${isOut ? ticks : ''}</div>
            </div>
        `;
    }));

    feed.innerHTML = htmlParts.join('');
    feed.scrollTop = feed.scrollHeight;
}

function handleChatKey(e) {
    if (e.key === 'Enter' && state.profile.enterToSend) {
        e.preventDefault();
        sendChatMessage();
    }
}

function sendChatMessage() {
    const input = document.getElementById('chatMsgInput');
    const text = input.value.trim();
    if (!text) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msg = {
        id: 'msg_' + Date.now(),
        sender: state.profile.name,
        text,
        time: now,
        out: true
    };

    state.chats[state.activeChatId] = state.chats[state.activeChatId] || [];
    state.chats[state.activeChatId].push(msg);
    saveState();
    input.value = '';
    renderMessages();
    renderContacts();

    if (state.activeChatId === 'global_room' && isCloudConnected) {
        if (firebaseDb) {
            firebaseDb.ref('byeapp/global_chat').push({
                sender: state.profile.name,
                text,
                time: now,
                ts: Date.now()
            });
        } else if (phpApiUrl) {
            fetch(phpApiUrl + '?action=send_chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(msg)
            }).catch(() => {});
        }
    } else if (!isCloudConnected) {
        setTimeout(() => {
            const replies = [
                'Elama! Eka supiriyata wada karanawa 🔥',
                'GitHub Pages link eka share karanna!',
                'Firebase URL or api.php connect kalama live chat sync wenawa.'
            ];
            const reply = {
                id: 'rep_' + Date.now(),
                sender: document.getElementById('activeChatName').textContent,
                text: replies[Math.floor(Math.random() * replies.length)],
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                out: false
            };
            state.chats[state.activeChatId] = state.chats[state.activeChatId] || [];
            state.chats[state.activeChatId].push(reply);
            saveState();
            renderMessages();
            renderContacts();
        }, 900);
    }
}

async function sendChatImage(e) {
    const input = e && e.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    const id = 'cimg_' + Date.now();
    const mediaKey = 'media_' + id;
    const blobUrl = URL.createObjectURL(file);
    await saveBlobToIDB(mediaKey, file);
    runtimeBlobUrls[mediaKey] = blobUrl;

    const msg = {
        id,
        sender: state.profile.name,
        text: '',
        mediaKey,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        out: true
    };
    state.chats[state.activeChatId] = state.chats[state.activeChatId] || [];
    state.chats[state.activeChatId].push(msg);
    saveState();
    renderMessages();
    renderContacts();
    input.value = '';
}

function promptNewRoom() {
    const name = prompt('Enter contact or group room name:');
    if (!name || !name.trim()) return;
    const id = 'room_' + Date.now();
    state.contacts.unshift({
        id,
        name: name.trim(),
        avatar: getInitials(name.trim()),
        status: 'Active Group',
        isRoom: true
    });
    state.chats[id] = [];
    saveState();
    openChatThread(id);
}

let canvasPlaying = true;
let canvasFrame = 0;
let playbackRate = 1;

function startWatchCanvasLoop() {
    const canvas = document.getElementById('watchCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function draw() {
        if (canvasPlaying && canvas.style.display !== 'none') {
            canvasFrame += 0.03 * playbackRate;
            const w = canvas.width, h = canvas.height;
            const grad = ctx.createLinearGradient(0, 0, w, h);
            grad.addColorStop(0, '#07131f');
            grad.addColorStop(0.5, '#0f2942');
            grad.addColorStop(1, '#061019');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, w, h);

            ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
                ctx.beginPath();
                for (let x = 0; x <= w; x += 16) {
                    const y = h / 2 + Math.sin(x * 0.012 + canvasFrame + i) * (35 + i * 10);
                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }

            ctx.fillStyle = '#f1f5f9';
            ctx.font = 'bold 20px sans-serif';
            ctx.fillText('BYEAPP 4K STREAM PREVIEW', 28, 46);
            ctx.fillStyle = '#00e5ff';
            ctx.font = '14px sans-serif';
            ctx.fillText('Upload any MP4 video to watch real playback here', 28, 72);
        }
        requestAnimationFrame(draw);
    }
    draw();
}

function toggleCanvasPlay() {
    const vid = document.getElementById('watchVideoEl');
    const btn = document.getElementById('playPauseBtn');
    if (vid.style.display !== 'none') {
        if (vid.paused) { vid.play().catch(() => {}); btn.textContent = '⏸ Pause'; }
        else { vid.pause(); btn.textContent = '▶ Play'; }
    } else {
        canvasPlaying = !canvasPlaying;
        btn.textContent = canvasPlaying ? '⏸ Pause' : '▶ Play';
    }
}

function cyclePlaybackRate() {
    const rates = [1, 1.25, 1.5, 2];
    playbackRate = rates[(rates.indexOf(playbackRate) + 1) % rates.length];
    document.getElementById('watchVideoEl').playbackRate = playbackRate;
    document.getElementById('speedBtn').textContent = 'Speed: ' + playbackRate + 'x';
}

function toggleSubscribe() {
    const btn = document.getElementById('subBtn');
    const subscribed = btn.textContent === 'Subscribed ✓';
    btn.textContent = subscribed ? 'Subscribe' : 'Subscribed ✓';
    btn.classList.toggle('active', !subscribed);
}

function likeActiveVideo() {
    showToast('Liked Video! ❤️');
}

async function playWatchVideo(videoId) {
    const vidObj = state.videos.find(v => v.id === videoId);
    if (!vidObj) return;
    document.getElementById('watchTitle').textContent = vidObj.title;
    document.getElementById('watchMeta').textContent = `${vidObj.channel} • ${vidObj.views}`;

    const videoEl = document.getElementById('watchVideoEl');
    const canvasEl = document.getElementById('watchCanvas');
    const src = await resolveMediaSrc(vidObj);

    if (src) {
        canvasEl.style.display = 'none';
        videoEl.style.display = 'block';
        videoEl.src = src;
        videoEl.playbackRate = playbackRate;
        videoEl.play().catch(() => {});
    } else {
        videoEl.pause();
        videoEl.style.display = 'none';
        canvasEl.style.display = 'block';
        canvasPlaying = true;
    }
}

async function renderWatchSection() {
    const queue = document.getElementById('videoQueue');
    queue.innerHTML = state.videos.map(v => `
        <div class="card" style="display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;padding:12px;" onclick="playWatchVideo('${escapeHtml(v.id)}')">
            <div style="min-width:0;">
                <h4 style="font-size:0.92rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(v.title)}</h4>
                <span style="font-size:0.78rem;color:var(--text-secondary);">${escapeHtml(v.channel)} • ${escapeHtml(v.views)}</span>
            </div>
            <button type="button" class="chip-btn" style="flex-shrink:0;">▶ Play</button>
        </div>
    `).join('');

    const shelf = document.getElementById('reelsShelf');
    const reels = state.posts.filter(p => p.type === 'reel');
    const reelCards = await Promise.all(reels.map(async r => {
        const src = await resolveMediaSrc(r);
        return `
            <div class="reel-mini-card" style="background:${escapeHtml(r.presetGradient || 'linear-gradient(135deg,#1e293b,#0f172a)')};" onclick="switchView('feed');setFeedFilter('reel');">
                ${src ? `<video src="${escapeHtml(src)}" playsinline muted loop onmouseover="this.play().catch(()=>{})" onmouseout="this.pause()"></video>` : ''}
                <div class="reel-mini-overlay">
                    <strong style="font-size:0.8rem;display:block;">${escapeHtml(r.author)}</strong>
                    <span style="font-size:0.72rem;color:#cbd5e1;">${escapeHtml((r.caption || 'Watch Reel').slice(0, 36))}</span>
                </div>
            </div>
        `;
    }));
    shelf.innerHTML = reelCards.join('') || '<p style="color:var(--text-secondary);font-size:0.85rem;">Upload a 9:16 Reel to feature it here.</p>';
}

function renderStudioStats() {
    document.getElementById('profileDisplayName').textContent = state.profile.name;
    document.getElementById('profileHandle').textContent = state.profile.handle;
    document.getElementById('profileBio').textContent = state.profile.bio;
    const initials = getInitials(state.profile.name);
    document.getElementById('profileBigAvatar').textContent = initials;
    document.getElementById('composerAvatar').textContent = initials;

    document.getElementById('statPosts').textContent = state.posts.length;
    document.getElementById('statVideos').textContent = state.videos.length;
    document.getElementById('statSaved').textContent = state.posts.filter(p => p.saved).length;

    const list = document.getElementById('myUploadsList');
    const myPosts = state.posts.filter(p => p.author === state.profile.name);
    list.innerHTML = myPosts.map(p => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px;background:var(--bg-elevated);border-radius:10px;">
            <div style="min-width:0;">
                <strong style="font-size:0.88rem;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">[${escapeHtml(p.type.toUpperCase())}] ${escapeHtml((p.caption || 'Media Upload').slice(0, 42))}</strong>
                <div style="font-size:0.75rem;color:var(--text-secondary);">${p.likes || 0} likes • ${(p.comments || []).length} comments</div>
            </div>
            <button type="button" class="chip-btn" style="color:var(--danger);flex-shrink:0;" onclick="deletePost('${escapeHtml(p.id)}')">Delete</button>
        </div>
    `).join('') || '<p style="color:var(--text-secondary);font-size:0.85rem;">You have not published any posts yet.</p>';
}

function deletePost(id) {
    state.posts = state.posts.filter(p => p.id !== id);
    saveState();
    renderStudioStats();
    renderFeed();
    showToast('Item deleted');
}

function loadSettingsUI() {
    document.getElementById('setDisplayName').value = state.profile.name;
    document.getElementById('setHandle').value = state.profile.handle;
    document.getElementById('setBio').value = state.profile.bio;
    document.getElementById('togglePrivate').checked = !!state.profile.privateAccount;
    document.getElementById('toggleReceipts').checked = state.profile.readReceipts !== false;
    document.getElementById('toggleEnterSend').checked = state.profile.enterToSend !== false;
    document.getElementById('setPinInput').value = state.profile.pin || '';
}

function saveProfileSettings() {
    const name = document.getElementById('setDisplayName').value.trim();
    const handle = document.getElementById('setHandle').value.trim();
    const bio = document.getElementById('setBio').value.trim();
    if (name) state.profile.name = name;
    if (handle) state.profile.handle = handle.startsWith('@') ? handle : '@' + handle;
    state.profile.bio = bio;
    saveState();
    renderStudioStats();
    showToast('Profile Updated!');
}

function saveToggles() {
    state.profile.privateAccount = document.getElementById('togglePrivate').checked;
    state.profile.readReceipts = document.getElementById('toggleReceipts').checked;
    state.profile.enterToSend = document.getElementById('toggleEnterSend').checked;
    saveState();
    renderMessages();
    showToast('Preferences Saved');
}

function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'byeapp-backup.json';
    a.click();
}

function importBackup(e) {
    const input = e && e.target;
    const file = input && input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
        try {
            JSON.parse(reader.result);
            localStorage.setItem('byeapp_v3_state', reader.result);
            location.reload();
        } catch (err) {
            showToast('Invalid backup file');
        }
    };
    reader.readAsText(file);
    input.value = '';
}

function resetAllData() {
    if (!confirm('Reset all local ByeApp data to defaults?')) return;
    localStorage.removeItem('byeapp_v3_state');
    location.reload();
}

// --- Backend Sync (Firebase OR PHP API) ---
function openCloudModal() {
    document.getElementById('firebaseDbUrlInput').value = localStorage.getItem('byeapp_backend_url') || '';
    document.getElementById('cloudModal').classList.add('open');
}

function connectBackendSync(savedUrl) {
    const url = (savedUrl || document.getElementById('firebaseDbUrlInput').value || '').trim().replace(/\/$/, '');
    if (!url.startsWith('http')) {
        if (!savedUrl) showToast('Enter a valid Firebase URL or PHP api.php URL');
        return;
    }

    localStorage.setItem('byeapp_backend_url', url);
    isCloudConnected = true;
    document.getElementById('syncDot').classList.add('live');

    if (url.endsWith('.php')) {
        phpApiUrl = url;
        firebaseDb = null;
        document.getElementById('syncStatusText').textContent = 'PHP Live';
        pollPhpBackend();
        if (phpPollTimer) clearInterval(phpPollTimer);
        phpPollTimer = setInterval(pollPhpBackend, 3500);
        if (!savedUrl) {
            closeModal('cloudModal');
            showToast('Connected to PHP Backend!');
        }
    } else {
        phpApiUrl = '';
        if (phpPollTimer) clearInterval(phpPollTimer);
        try {
            if (!window.firebase || !firebase.apps) {
                showToast('Firebase SDK not loaded');
                return;
            }
            if (!firebase.apps.length) {
                firebase.initializeApp({ databaseURL: url });
            }
            firebaseDb = firebase.database();
            document.getElementById('syncStatusText').textContent = 'Firebase Live';

            firebaseDb.ref('byeapp/global_chat').limitToLast(40).on('value', (snap) => {
                const val = snap.val();
                if (!val) return;
                state.chats.global_room = Object.entries(val).map(([k, v]) => ({
                    id: k,
                    sender: v.sender || 'User',
                    text: v.text || '',
                    time: v.time || '',
                    out: v.sender === state.profile.name
                }));
                if (state.activeChatId === 'global_room') renderMessages();
                renderContacts();
            });

            firebaseDb.ref('byeapp/posts').limitToLast(30).on('value', (snap) => {
                const val = snap.val();
                if (!val) return;
                const cloudPosts = Object.values(val).reverse();
                const localOnly = state.posts.filter(p => !cloudPosts.some(cp => cp.id === p.id));
                state.posts = [...cloudPosts, ...localOnly];
                renderFeed();
            });

            if (!savedUrl) {
                closeModal('cloudModal');
                showToast('Connected to Firebase Cloud!');
            }
        } catch (err) {
            console.error(err);
            showToast('Could not connect to Firebase URL');
        }
    }
}

async function pollPhpBackend() {
    if (!phpApiUrl) return;
    try {
        const res = await fetch(phpApiUrl + '?action=fetch');
        const data = await res.json();
        if (Array.isArray(data.posts)) {
            const localOnly = state.posts.filter(p => !data.posts.some(sp => sp.id === p.id));
            state.posts = [...data.posts, ...localOnly];
            renderFeed();
        }
        if (Array.isArray(data.chats)) {
            state.chats.global_room = data.chats.map(m => ({
                ...m,
                out: m.sender === state.profile.name
            }));
            if (state.activeChatId === 'global_room') renderMessages();
            renderContacts();
        }
    } catch (e) {
        console.warn('PHP sync poll failed:', e);
    }
}

async function uploadFileToPhp(file) {
    if (!phpApiUrl || !file) return '';
    try {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(phpApiUrl + '?action=upload', { method: 'POST', body: fd });
        const data = await res.json();
        return data.url || '';
    } catch (e) {
        return '';
    }
}

function pushPostToBackend(post) {
    if (!isCloudConnected) return;
    const cleanPost = { ...post };
    delete cleanPost.mediaKey;

    if (firebaseDb) {
        firebaseDb.ref('byeapp/posts/' + post.id).set(cleanPost);
    } else if (phpApiUrl) {
        fetch(phpApiUrl + '?action=create_post', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(cleanPost)
        }).catch(() => {});
    }
}

function disconnectCloud() {
    localStorage.removeItem('byeapp_backend_url');
    isCloudConnected = false;
    firebaseDb = null;
    phpApiUrl = '';
    if (phpPollTimer) clearInterval(phpPollTimer);
    document.getElementById('syncDot').classList.remove('live');
    document.getElementById('syncStatusText').textContent = 'Local Mode';
    closeModal('cloudModal');
    showToast('Switched to Local Mode');
}

function getInitials(name) {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    return parts.map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'U';
}

function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, m => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
}

window.addEventListener('DOMContentLoaded', async () => {
    await initMediaDB();

    if (state.profile.theme && state.profile.theme !== 'cyan') {
        document.documentElement.setAttribute('data-theme', state.profile.theme);
    }
    if (state.profile.pin) {
        document.getElementById('lockScreen').classList.add('active');
    }

    loadSettingsUI();
    renderStories();
    await renderFeed();
    renderContacts();
    selectChatThread(state.activeChatId);
    await renderWatchSection();
    renderStudioStats();
    startWatchCanvasLoop();

    const savedUrl = localStorage.getItem('byeapp_backend_url');
    if (savedUrl) connectBackendSync(savedUrl);
});
