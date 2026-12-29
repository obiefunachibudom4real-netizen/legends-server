const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

let users = [];
let posts = [];
let nextUserId = 1;

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

app.get('/', (req, res) => res.json({ status: 'ok', message: 'Legends Arena 3.0 Server Running', users: users.length, posts: posts.length }));

app.post('/api/register', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.json({ success: false, message: 'Fill all' });
  if (users.find(u => u.username === username)) return res.json({ success: false, message: 'Username taken' });
  const user = { id: nextUserId++, username, password, avatar: '', bio: '' };
  users.push(user);
  res.json({ success: true, user: { id: user.id, username: user.username } });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  const user = users.find(u => u.username === username && u.password === password);
  if (!user) return res.json({ success: false, message: 'Wrong login' });
  res.json({ success: true, user: { id: user.id, username: user.username } });
});

app.get('/api/users', (req, res) => res.json(users.map(u => ({ id: u.id, username: u.username, avatar: u.avatar, bio: u.bio }))));

app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.json({ success: false });
  res.json({ success: true, url: '/uploads/' + req.file.filename });
});

app.post('/api/posts', (req, res) => {
  const { userId, username, text, image } = req.body;
  const post = { id: Date.now(), userId, username, text: text || '', image: image || '', likes: 0, time: new Date().toLocaleString() };
  posts.unshift(post);
  res.json({ success: true, post });
});

app.get('/api/posts', (req, res) => res.json(posts));

app.post('/api/like/:id', (req, res) => {
  const p = posts.find(x => x.id == req.params.id);
  if (p) p.likes++;
  res.json({ success: true });
});

app.listen(PORT, () => console.log('Legends Server on ' + PORT));
