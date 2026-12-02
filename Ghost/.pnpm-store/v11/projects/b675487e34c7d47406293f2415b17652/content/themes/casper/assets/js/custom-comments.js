/**
 * Custom Post Comment System for Ghost Casper Theme
 * - Persists comments per post in localStorage (zero external server failure)
 * - Supports nested replies, likes, delete, avatar initials, and Dark Mode
 */
(function() {
  var AUTHOR_CACHE_KEY = 'ghost_comment_author_name';

  function getInitials(name) {
    var parts = String(name || 'A').trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }

  function getAvatarColor(name) {
    var colors = ['#2563eb', '#7c3aed', '#db2777', '#059669', '#d97706', '#0891b2', '#4f46e5'];
    var hash = 0;
    var str = String(name || '');
    for (var i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  function formatTime(isoString) {
    var date = new Date(isoString);
    if (isNaN(date.getTime())) return '';
    var diffSec = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSec < 60) return 'Vừa xong';
    if (diffSec < 3600) return Math.floor(diffSec / 60) + ' phút trước';
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + ' giờ trước';
    return date.toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function initCustomComments() {
    var section = document.getElementById('custom-comments-section');
    if (!section) return;

    var postId = section.getAttribute('data-post-id');
    if (!postId) return;

    var STORAGE_KEY = 'ghost_comments_' + postId;
    var form = document.getElementById('custom-comment-form');
    var authorInput = document.getElementById('comment-author-input');
    var bodyInput = document.getElementById('comment-body-input');
    var listEl = document.getElementById('custom-comments-list');
    var countEl = document.getElementById('custom-comments-count');

    // Restore last used author name
    var savedAuthor = localStorage.getItem(AUTHOR_CACHE_KEY);
    if (savedAuthor && authorInput) {
      authorInput.value = savedAuthor;
    }

    function loadComments() {
      try {
        var raw = localStorage.getItem(STORAGE_KEY);
        var parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveComments(comments) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
    }

    function countTotal(comments) {
      var total = comments.length;
      comments.forEach(function(c) {
        if (Array.isArray(c.replies)) {
          total += c.replies.length;
        }
      });
      return total;
    }

    function createCommentNode(item, parentId, allComments) {
      var card = document.createElement('div');
      card.className = parentId ? 'custom-comment-item is-reply' : 'custom-comment-item';

      var avatar = document.createElement('div');
      avatar.className = 'custom-comment-avatar';
      avatar.style.backgroundColor = getAvatarColor(item.author);
      avatar.textContent = getInitials(item.author);

      var main = document.createElement('div');
      main.className = 'custom-comment-main';

      var meta = document.createElement('div');
      meta.className = 'custom-comment-meta';

      var authorSpan = document.createElement('strong');
      authorSpan.className = 'custom-comment-author';
      authorSpan.textContent = item.author;

      var timeSpan = document.createElement('span');
      timeSpan.className = 'custom-comment-time';
      timeSpan.textContent = formatTime(item.createdAt);

      meta.appendChild(authorSpan);
      meta.appendChild(timeSpan);

      var text = document.createElement('p');
      text.className = 'custom-comment-text';
      text.textContent = item.text;

      var actions = document.createElement('div');
      actions.className = 'custom-comment-item-actions';

      // Like button
      var likeBtn = document.createElement('button');
      likeBtn.type = 'button';
      likeBtn.className = 'custom-comment-action-btn';
      likeBtn.textContent = '👍 Thích (' + (item.likes || 0) + ')';
      likeBtn.addEventListener('click', function() {
        item.likes = (item.likes || 0) + 1;
        saveComments(allComments);
        render();
      });
      actions.appendChild(likeBtn);

      // Reply button (only on top-level comments)
      var replyBox = null;
      if (!parentId) {
        var replyBtn = document.createElement('button');
        replyBtn.type = 'button';
        replyBtn.className = 'custom-comment-action-btn';
        replyBtn.textContent = '↩️ Trả lời';
        replyBtn.addEventListener('click', function() {
          if (replyBox) {
            replyBox.classList.toggle('is-open');
            var input = replyBox.querySelector('textarea');
            if (replyBox.classList.contains('is-open') && input) {
              input.focus();
            }
          }
        });
        actions.appendChild(replyBtn);
      }

      // Delete button
      var deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'custom-comment-action-btn is-delete';
      deleteBtn.textContent = '🗑️ Xóa';
      deleteBtn.addEventListener('click', function() {
        if (!parentId) {
          var filtered = allComments.filter(function(c) { return c.id !== item.id; });
          saveComments(filtered);
        } else {
          allComments.forEach(function(c) {
            if (c.id === parentId && Array.isArray(c.replies)) {
              c.replies = c.replies.filter(function(r) { return r.id !== item.id; });
            }
          });
          saveComments(allComments);
        }
        render();
      });
      actions.appendChild(deleteBtn);

      main.appendChild(meta);
      main.appendChild(text);
      main.appendChild(actions);

      // Inline reply form for top-level comments
      if (!parentId) {
        replyBox = document.createElement('form');
        replyBox.className = 'custom-reply-form';

        var rAuthor = document.createElement('input');
        rAuthor.type = 'text';
        rAuthor.className = 'custom-comment-input';
        rAuthor.placeholder = 'Tên của bạn *';
        rAuthor.maxLength = 60;
        rAuthor.required = true;
        if (localStorage.getItem(AUTHOR_CACHE_KEY)) {
          rAuthor.value = localStorage.getItem(AUTHOR_CACHE_KEY);
        }

        var rBody = document.createElement('textarea');
        rBody.className = 'custom-comment-textarea';
        rBody.rows = 2;
        rBody.placeholder = 'Viết phản hồi... *';
        rBody.maxLength = 1000;
        rBody.required = true;

        var rSubmit = document.createElement('button');
        rSubmit.type = 'submit';
        rSubmit.className = 'custom-comment-submit is-small';
        rSubmit.textContent = 'Gửi trả lời';

        replyBox.appendChild(rAuthor);
        replyBox.appendChild(rBody);
        replyBox.appendChild(rSubmit);

        replyBox.addEventListener('submit', function(e) {
          e.preventDefault();
          var name = rAuthor.value.trim();
          var content = rBody.value.trim();
          if (!name || !content) return;

          localStorage.setItem(AUTHOR_CACHE_KEY, name);
          if (!Array.isArray(item.replies)) item.replies = [];
          item.replies.push({
            id: 'rep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
            author: name,
            text: content,
            likes: 0,
            createdAt: new Date().toISOString()
          });
          saveComments(allComments);
          render();
        });

        main.appendChild(replyBox);

        if (Array.isArray(item.replies) && item.replies.length > 0) {
          var repliesWrap = document.createElement('div');
          repliesWrap.className = 'custom-comment-replies';
          item.replies.forEach(function(rep) {
            repliesWrap.appendChild(createCommentNode(rep, item.id, allComments));
          });
          main.appendChild(repliesWrap);
        }
      }

      card.appendChild(avatar);
      card.appendChild(main);
      return card;
    }

    function render() {
      var comments = loadComments();
      if (countEl) {
        countEl.textContent = '(' + countTotal(comments) + ')';
      }

      listEl.innerHTML = '';
      if (comments.length === 0) {
        var empty = document.createElement('div');
        empty.className = 'custom-comments-empty';
        empty.textContent = 'Chưa có bình luận nào. Hãy là người đầu tiên chia sẻ ý kiến của bạn!';
        listEl.appendChild(empty);
        return;
      }

      comments.forEach(function(comment) {
        listEl.appendChild(createCommentNode(comment, null, comments));
      });
    }

    form.addEventListener('submit', function(e) {
      e.preventDefault();
      var author = authorInput.value.trim();
      var text = bodyInput.value.trim();
      if (!author || !text) return;

      localStorage.setItem(AUTHOR_CACHE_KEY, author);

      var comments = loadComments();
      comments.unshift({
        id: 'cmt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        author: author,
        text: text,
        likes: 0,
        replies: [],
        createdAt: new Date().toISOString()
      });

      saveComments(comments);
      bodyInput.value = '';
      render();
    });

    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCustomComments);
  } else {
    initCustomComments();
  }
})();
