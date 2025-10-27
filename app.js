const btnSubmit = document.getElementById('submit');
const inputName = document.getElementById('name');
const inputAge = document.getElementById('age');
const inputEmail = document.getElementById('email');
const btnList = document.getElementById('btnList');
const listContainer = document.getElementById('personList');

const db = new PouchDB('personas');

// ===== GUARDAR PERSONA =====
btnSubmit.addEventListener('click', (event) => {
  event.preventDefault();

  if (!inputName.value || !inputAge.value || !inputEmail.value) {
    showToast('⚠️ Todos los campos son obligatorios', 'warning');
    return;
  }

  const persona = {
    _id: new Date().toISOString(),
    name: inputName.value.trim(),
    age: inputAge.value.trim(),
    email: inputEmail.value.trim(),
    status: 'pending'
  };

  db.put(persona)
    .then(() => {
      inputName.value = '';
      inputAge.value = '';
      inputEmail.value = '';
      listPersons();

      showToast('✅ Persona guardada con éxito', 'success');
    })
    .catch(() => showToast('❌ Error al guardar la persona', 'error'));
});

// ===== LISTAR PERSONAS =====
btnList.addEventListener('click', listPersons);

function listPersons() {
  db.allDocs({ include_docs: true, descending: true })
    .then((result) => renderList(result.rows))
    .catch(() => showToast('❌ Error al listar datos', 'error'));
}

// ===== MOSTRAR REGISTROS =====
function renderList(rows) {
  listContainer.innerHTML = '';

  if (rows.length === 0) {
    listContainer.innerHTML = '<li class="empty">No hay registros aún.</li>';
    return;
  }

  rows.forEach((row) => {
    const li = document.createElement('li');
    li.classList.add('fadeIn');
    li.setAttribute('data-id', row.doc._id);

    li.innerHTML = `
      <strong>${row.doc.name}</strong> — ${row.doc.age} años <br>
      <a href="mailto:${row.doc.email}">${row.doc.email}</a>
      <br>
      <small>Status: ${row.doc.status}</small><br>
      <button class="delete-btn">🗑 Eliminar</button>
    `;

    li.querySelector('.delete-btn').addEventListener('click', () => {
      deletePerson(row.doc, li);
    });

    listContainer.appendChild(li);
  });
}

// ===== ELIMINAR PERSONA =====
function deletePerson(doc, liElement) {
  db.remove(doc)
    .then(() => {
      liElement.classList.add('fadeOut');
      setTimeout(() => liElement.remove(), 400);
      showToast('🗑 Registro eliminado', 'error');
    })
    .catch(() => showToast('❌ Error al eliminar', 'error'));
}

// ===== TOASTIFY =====
function showToast(message, type = 'info') {
  let bgColor;
  switch (type) {
    case 'success':
      bgColor = 'linear-gradient(to right, #00b09b, #96c93d)';
      break;
    case 'error':
      bgColor = 'linear-gradient(to right, #ff5f6d, #ffc371)';
      break;
    case 'warning':
      bgColor = 'linear-gradient(to right, #f9d423, #ff4e50)';
      break;
    default:
      bgColor = 'linear-gradient(to right, #2196f3, #21cbf3)';
  }

  Toastify({
    text: message,
    duration: 2500,
    close: true,
    gravity: 'top',
    position: 'center',
    stopOnFocus: true,
    style: { background: bgColor, borderRadius: '8px', fontWeight: '600' }
  }).showToast();
}
