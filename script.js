let posts = [];
let comments = [];
let postMaxId = 0;
let commentMaxId = 0;
let editingPostId = null;
let editingCommentId = null;


// --- Đã loại bỏ fetch('db.json') và các đoạn mã thừa gây lỗi ---
// Load dữ liệu từ json-server
async function loadData() {
  try {
    const postsRes = await fetch('http://localhost:3000/posts');
    posts = await postsRes.json();
    const commentsRes = await fetch('http://localhost:3000/comments');
    comments = await commentsRes.json();
    postMaxId = posts.reduce((max, item) => {
      let idNum = parseInt(item.id);
      return (!isNaN(idNum) && idNum > max) ? idNum : max;
    }, 0);
    commentMaxId = comments.reduce((max, item) => {
      let idNum = parseInt(item.id);
      return (!isNaN(idNum) && idNum > max) ? idNum : max;
    }, 0);
    renderPostsTable();
    renderCommentsTable();
  } catch (err) {
    document.getElementById('posts-table').textContent = 'Error loading data: ' + err;
  }
}
        }
      });
    }
    // Tìm maxId
    postMaxId = posts.reduce((max, item) => {
      let idNum = parseInt(item.id);
      return (!isNaN(idNum) && idNum > max) ? idNum : max;
    }, 0);
    commentMaxId = comments.reduce((max, item) => {
      let idNum = parseInt(item.id);
      return (!isNaN(idNum) && idNum > max) ? idNum : max;
    }, 0);
    renderPostsTable();
    renderCommentsTable();
  })
  .catch(err => {
    document.getElementById('posts-table').textContent = 'Error loading data: ' + err;
  });

function renderPostsTable() {
  let html = '<table class="table table-bordered"><thead><tr>';
  html += '<th>id</th><th>title</th><th>views</th><th>actions</th></tr></thead><tbody>';
  posts.forEach(post => {
    const isDel = post.isDeleted;
    let trStyle = isDel ? 'style="text-decoration: line-through; color: #888;"' : '';
    html += `<tr ${trStyle}>`;
    html += `<td>${post.id}</td><td>${post.title || ''}</td><td>${post.views || ''}</td>`;
    html += `<td>`;
    html += `<button class='btn btn-sm btn-primary' onclick='editPost(${JSON.stringify(post.id)})'>Edit</button> `;
    if (!isDel) html += `<button class='btn btn-sm btn-danger' onclick='deletePost(${JSON.stringify(post.id)})'>Xóa mềm</button>`;
    else html += `<button class='btn btn-sm btn-secondary' disabled>Đã xóa</button>`;
    html += `</td></tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('posts-table').innerHTML = html;
}

function renderCommentsTable() {
  let html = '<table class="table table-bordered"><thead><tr>';
  html += '<th>id</th><th>text</th><th>postId</th><th>actions</th></tr></thead><tbody>';
  comments.forEach(cmt => {
    const isDel = cmt.isDeleted;
    let trStyle = isDel ? 'style="text-decoration: line-through; color: #888;"' : '';
    html += `<tr ${trStyle}>`;
    html += `<td>${cmt.id}</td><td>${cmt.text || ''}</td><td>${cmt.postId || ''}</td>`;
    html += `<td>`;
    html += `<button class='btn btn-sm btn-primary' onclick='editComment(${JSON.stringify(cmt.id)})'>Edit</button> `;
    if (!isDel) html += `<button class='btn btn-sm btn-danger' onclick='deleteComment(${JSON.stringify(cmt.id)})'>Delete</button>`;
    else html += `<button class='btn btn-sm btn-secondary' disabled>Đã xóa</button>`;
    html += `</td></tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('comments-table').innerHTML = html;
}

function onChanged() {
  const searchValue = document.getElementById('searchInput').value.trim().toLowerCase();
  filteredData = originalData.filter(item =>
    item.title && item.title.toLowerCase().includes(searchValue)
  );
  applySort();
  renderTable(filteredData, document.getElementById('data-container'));
}

function sortBy(key) {
  if (sortState.key === key) {
    sortState.asc = !sortState.asc;
  } else {
    sortState.key = key;
    sortState.asc = true;
  }
  applySort();
  renderTable(filteredData, document.getElementById('data-container'));
  updateSortIcons();
}

function applySort() {
  if (!sortState.key) return;
  filteredData.sort((a, b) => {
    let v1 = a[sortState.key], v2 = b[sortState.key];
    if (typeof v1 === 'string') v1 = v1.toLowerCase();
    if (typeof v2 === 'string') v2 = v2.toLowerCase();
    if (v1 < v2) return sortState.asc ? -1 : 1;
    if (v1 > v2) return sortState.asc ? 1 : -1;
    return 0;
  });
}

function updateSortIcons() {
  document.getElementById('sortTitleIcon').textContent = sortState.key === 'title' ? (sortState.asc ? '▲' : '▼') : '';
  document.getElementById('sortPriceIcon').textContent = sortState.key === 'price' ? (sortState.asc ? '▲' : '▼') : '';
}

function renderTable(data, container) {
  if (!data.length) {
    container.innerHTML = '<div class="alert alert-warning">Không có dữ liệu.</div>';
    return;
  }
  container.innerHTML = renderTableString(data);
}

function renderTableString(data) {
  if (!data.length) return '<div class="alert alert-warning">Không có dữ liệu.</div>';
  const keys = Object.keys(data[0]);
  let html = '<table class="table table-bordered table-hover align-middle">';
  html += '<thead class="table-light"><tr>';
  html += keys.map(k => `<th>${k}</th>`).join('');
  html += '<th>Thao tác</th>';
  html += '</tr></thead><tbody>';
  html += data.map((row, idx) => {
    const isDeleted = row.isDeleted;
    let trStyle = isDeleted ? 'style="text-decoration: line-through; color: #888;"' : '';
    let rowHtml = `<tr ${trStyle}>`;
    rowHtml += keys.map(k => {
      let value = row[k];
      if (k === 'images' && Array.isArray(value) && value.length > 0) {
        return `<td><img src="${value[0]}" alt="image" style="max-width:100px;max-height:100px"></td>`;
      }
      if (k === 'image' && typeof value === 'string') {
        return `<td><img src="${value}" alt="image" style="max-width:100px;max-height:100px"></td>`;
      }
      if (k === 'category' && value && typeof value === 'object' && value.name) {
        return `<td>${value.name}</td>`;
      }
      if (typeof value === 'object' && value !== null && k !== 'comments') {
        return `<td>${JSON.stringify(value)}</td>`;
      }
      if (k === 'comments') {
        return `<td>${renderComments(value, row, idx)}</td>`;
      }
      return `<td>${value}</td>`;
    }).join('');
    // Thao tác xóa mềm
    rowHtml += `<td>`;
    if (!isDeleted) {
      rowHtml += `<button class='btn btn-sm btn-danger' onclick='softDelete(${JSON.stringify(row.id)})'>Xóa mềm</button> `;
    } else {
      rowHtml += `<button class='btn btn-sm btn-secondary' disabled>Đã xóa</button> `;
    }
    rowHtml += `</td>`;
    rowHtml += `</tr>`;
    return rowHtml;
  }).join('');
  html += '</tbody></table>';
  return html;
}

// Xóa mềm
function softDelete(id) {
  const item = originalData.find(x => x.id == id);
  if (item) {
    item.isDeleted = true;
    renderTable(filteredData, document.getElementById('data-container'));
  }
}

// Render comments CRUD
function renderComments(comments, post, postIdx) {
  if (!Array.isArray(comments)) comments = [];
  let html = '<ul class="list-unstyled">';
  comments.forEach((cmt, idx) => {
    const isDel = cmt.isDeleted;
    let style = isDel ? 'style="text-decoration: line-through; color: #888;"' : '';
    html += `<li ${style}>${cmt.text || ''} `;
    if (!isDel) {
      html += `<button class='btn btn-sm btn-outline-danger' onclick='softDeleteComment(${JSON.stringify(post.id)},${idx})'>Xóa mềm</button> `;
      html += `<button class='btn btn-sm btn-outline-primary' onclick='editComment(${JSON.stringify(post.id)},${idx})'>Sửa</button>`;
    } else {
      html += `<button class='btn btn-sm btn-secondary' disabled>Đã xóa</button>`;
    }
    html += `</li>`;
  });
  html += `</ul>`;
  html += `<input type='text' class='form-control form-control-sm mb-1' id='cmtInput_${post.id}' placeholder='Thêm bình luận...'>`;
  html += `<button class='btn btn-sm btn-success' onclick='addComment(${JSON.stringify(post.id)})'>Thêm</button>`;
  return html;
}

function addComment(postId) {
  const post = originalData.find(x => x.id == postId);
  const input = document.getElementById('cmtInput_' + postId);
  if (post && input && input.value.trim()) {
    if (!Array.isArray(post.comments)) post.comments = [];
    post.comments.push({ text: input.value.trim() });
    input.value = '';
    renderTable(filteredData, document.getElementById('data-container'));
  }
}

function softDeleteComment(postId, cmtIdx) {
  const post = originalData.find(x => x.id == postId);
  if (post && Array.isArray(post.comments) && post.comments[cmtIdx]) {
    post.comments[cmtIdx].isDeleted = true;
    renderTable(filteredData, document.getElementById('data-container'));
  }
}

function editComment(postId, cmtIdx) {
  const post = originalData.find(x => x.id == postId);
  if (post && Array.isArray(post.comments) && post.comments[cmtIdx]) {
    const newText = prompt('Sửa bình luận:', post.comments[cmtIdx].text);
    if (newText !== null) {
      post.comments[cmtIdx].text = newText;
      renderTable(filteredData, document.getElementById('data-container'));
    }
  }
}

// Thêm sản phẩm mới
function addNewProduct(product) {
  // Nếu không có id, tự động sinh id chuỗi
  if (!product.id) {
    maxId++;
    product.id = String(maxId);
  }
  originalData.push(product);
  filteredData = [...originalData];
  renderTable(filteredData, document.getElementById('data-container'));
}

// Thêm các hàm CRUD cho post
async function savePost() {
  const id = document.getElementById('postId').value.trim();
  const title = document.getElementById('postTitle').value.trim();
  const views = document.getElementById('postViews').value.trim();
  if (!title || !views) {
    alert('Vui lòng nhập đầy đủ title và views!');
    return;
  }
  if (editingPostId) {
    await fetch(`http://localhost:3000/posts/${editingPostId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingPostId, title, views })
    });
    editingPostId = null;
  } else {
    // ID tự tăng dạng chuỗi
    let newId = (postMaxId + 1).toString();
    await fetch('http://localhost:3000/posts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: newId, title, views })
    });
    postMaxId = Math.max(postMaxId, parseInt(newId));
  }
  await loadData();
  clearPostForm();
}

function clearPostForm() {
  document.getElementById('postId').value = '';
  document.getElementById('postTitle').value = '';
  document.getElementById('postViews').value = '';
  editingPostId = null;
}

function editPost(id) {
  const post = posts.find(p => String(p.id) === String(id));
  if (post) {
    document.getElementById('postId').value = post.id;
    document.getElementById('postTitle').value = post.title;
    document.getElementById('postViews').value = post.views;
    editingPostId = post.id;
  }
}

async function deletePost(id) {
  if (!confirm('Bạn có chắc muốn xóa mềm post này?')) return;
  await fetch(`http://localhost:3000/posts/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isDeleted: true })
  });
  await loadData();
  clearPostForm();
}

// --- CRUD hoàn chỉnh cho comments, xóa mềm, id tự tăng dạng chuỗi ---
async function saveComment() {
  const id = document.getElementById('commentId').value.trim();
  const text = document.getElementById('commentText').value.trim();
  const postId = document.getElementById('commentPostId').value.trim();
  if (!text || !postId) {
    alert('Vui lòng nhập đầy đủ text và postId!');
    return;
  }
  if (editingCommentId) {
    await fetch(`http://localhost:3000/comments/${editingCommentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingCommentId, text, postId })
    });
    editingCommentId = null;
  } else {
    let newId = (commentMaxId + 1).toString();
    await fetch('http://localhost:3000/comments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: newId, text, postId })
    });
    commentMaxId = Math.max(commentMaxId, parseInt(newId));
  }
  await loadData();
  clearCommentForm();
}

function clearCommentForm() {
  document.getElementById('commentId').value = '';
  document.getElementById('commentText').value = '';
  document.getElementById('commentPostId').value = '';
  editingCommentId = null;
}

function editComment(id) {
  const cmt = comments.find(c => String(c.id) === String(id));
  if (cmt) {
    document.getElementById('commentId').value = cmt.id;
    document.getElementById('commentText').value = cmt.text;
    document.getElementById('commentPostId').value = cmt.postId;
    editingCommentId = cmt.id;
  }
}

async function deleteComment(id) {
  if (!confirm('Bạn có chắc muốn xóa mềm comment này?')) return;
  await fetch(`http://localhost:3000/comments/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ isDeleted: true })
  });
  await loadData();
  clearCommentForm();
}

// Gán các hàm cho window để HTML gọi được (đặt ở cuối file)
window.savePost = savePost;
window.clearPostForm = clearPostForm;
window.editPost = editPost;
window.deletePost = deletePost;
window.saveComment = saveComment;
window.clearCommentForm = clearCommentForm;
window.editComment = editComment;
window.deleteComment = deleteComment;

// Load dữ liệu khi trang load
window.onload = function() {
  if (typeof loadData === 'function') loadData();
};
