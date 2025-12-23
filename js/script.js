// Datos de la aplicación
let participants = JSON.parse(localStorage.getItem('participants')) || [];
let positions = JSON.parse(localStorage.getItem('positions')) || [];
let votes = JSON.parse(localStorage.getItem('votes')) || {};

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

// Función de inicialización
function initializeApp() {
    loadParticipants();
    loadPositions();
    checkVotingAccess();
    loadResults();
    
    // Event listeners
    document.getElementById('participantForm').addEventListener('submit', handleParticipantRegistration);
    document.getElementById('positionForm').addEventListener('submit', handlePositionRegistration);
    document.getElementById('votingForm').addEventListener('submit', handleVoting);
    document.getElementById('sendEmailsBtn').addEventListener('click', sendVotingEmails);
    
    // Mostrar primera sección por defecto
    showSection('participants');
}

// Navegación entre secciones
function showSection(sectionName) {
    // Ocultar todas las secciones
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar la sección seleccionada
    document.getElementById(sectionName).classList.add('active');
    
    // Actualizar contenido según la sección
    switch(sectionName) {
        case 'voting':
            loadVotingForm();
            break;
        case 'results':
            loadResults();
            break;
    }
}

// === GESTIÓN DE PARTICIPANTES ===

function handleParticipantRegistration(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const participant = {
        id: Date.now().toString(),
        email: formData.get('email').toLowerCase().trim(),
        nombre: formData.get('nombre').trim(),
        apellido: formData.get('apellido').trim(),
        registeredAt: new Date().toISOString()
    };
    
    // Validar que el correo no esté ya registrado
    if (participants.find(p => p.email === participant.email)) {
        showMessage('error', 'Este correo electrónico ya está registrado.');
        return;
    }
    
    // Agregar participante
    participants.push(participant);
    saveParticipants();
    loadParticipants();
    
    // Limpiar formulario
    e.target.reset();
    showMessage('success', 'Participante registrado exitosamente.');
}

function saveParticipants() {
    localStorage.setItem('participants', JSON.stringify(participants));
}

function loadParticipants() {
    const tbody = document.querySelector('#participantsTable tbody');
    tbody.innerHTML = '';
    
    participants.forEach(participant => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${participant.email}</td>
            <td>${participant.nombre}</td>
            <td>${participant.apellido}</td>
            <td>
                <button class="btn btn-danger btn-small" onclick="deleteParticipant('${participant.id}')">
                    Eliminar
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function deleteParticipant(id) {
    if (confirm('¿Está seguro de que desea eliminar este participante?')) {
        participants = participants.filter(p => p.id !== id);
        saveParticipants();
        loadParticipants();
        showMessage('success', 'Participante eliminado exitosamente.');
    }
}

// === GESTIÓN DE CARGOS/PREGUNTAS ===

function handlePositionRegistration(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const position = {
        id: Date.now().toString(),
        name: formData.get('positionName').trim(),
        description: formData.get('positionDescription').trim(),
        candidates: ['No sé', 'Ninguno'],
        createdAt: new Date().toISOString()
    };
    
    positions.push(position);
    savePositions();
    loadPositions();
    
    // Limpiar formulario
    e.target.reset();
    showMessage('success', 'Cargo/Pregunta creado exitosamente.');
}

function savePositions() {
    localStorage.setItem('positions', JSON.stringify(positions));
}

function loadPositions() {
    const container = document.getElementById('positionsList');
    container.innerHTML = '';
    
    positions.forEach(position => {
        const positionDiv = document.createElement('div');
        positionDiv.className = 'position-item';
        positionDiv.innerHTML = `
            <div class="position-header">
                <h3 class="position-title">${position.name}</h3>
                <button class="btn btn-danger btn-small" onclick="deletePosition('${position.id}')">
                    Eliminar
                </button>
            </div>
            <p class="position-description">${position.description}</p>
            
            <div class="candidates-list">
                <h4>Opciones/Candidatos:</h4>
                <div id="candidates-${position.id}">
                    ${position.candidates.map(candidate => `
                        <div class="candidate-item">
                            <span>${candidate}</span>
                            ${!['No sé', 'Ninguno'].includes(candidate) ? 
                                `<button class="btn btn-danger btn-small" onclick="deleteCandidate('${position.id}', '${candidate}')">Eliminar</button>` : 
                                ''
                            }
                        </div>
                    `).join('')}
                </div>
                
                <div class="candidate-form">
                    <input type="text" id="newCandidate-${position.id}" placeholder="Nuevo candidato/opción">
                    <button class="btn btn-success btn-small" onclick="addCandidate('${position.id}')">
                        Agregar
                    </button>
                </div>
            </div>
        `;
        container.appendChild(positionDiv);
    });
}

function addCandidate(positionId) {
    const input = document.getElementById(`newCandidate-${positionId}`);
    const candidateName = input.value.trim();
    
    if (!candidateName) {
        showMessage('error', 'Por favor, ingrese un nombre para el candidato/opción.');
        return;
    }
    
    const position = positions.find(p => p.id === positionId);
    if (position.candidates.includes(candidateName)) {
        showMessage('error', 'Este candidato/opción ya existe.');
        return;
    }
    
    position.candidates.push(candidateName);
    savePositions();
    loadPositions();
    
    input.value = '';
    showMessage('success', 'Candidato/Opción agregado exitosamente.');
}

function deleteCandidate(positionId, candidateName) {
    if (confirm(`¿Está seguro de que desea eliminar "${candidateName}"?`)) {
        const position = positions.find(p => p.id === positionId);
        position.candidates = position.candidates.filter(c => c !== candidateName);
        savePositions();
        loadPositions();
        showMessage('success', 'Candidato/Opción eliminado exitosamente.');
    }
}

function deletePosition(id) {
    if (confirm('¿Está seguro de que desea eliminar este cargo/pregunta?')) {
        positions = positions.filter(p => p.id !== id);
        savePositions();
        loadPositions();
        showMessage('success', 'Cargo/Pregunta eliminado exitosamente.');
    }
}

// === GESTIÓN DE VOTACIÓN ===

function checkVotingAccess() {
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    
    if (email) {
        // Verificar que el correo esté registrado
        const participant = participants.find(p => p.email === email.toLowerCase());
        if (!participant) {
            showVotingMessage('error', 'Este correo no está autorizado para votar.');
            return;
        }
        
        // Verificar que no haya votado ya
        if (votes[email]) {
            showVotingMessage('info', 'Ya has votado anteriormente. Solo se permite un voto por correo.');
            return;
        }
        
        // Mostrar formulario de votación
        showVotingMessage('info', `Hola ${participant.nombre} ${participant.apellido}, puedes proceder a votar.`);
        loadVotingForm();
    } else {
        showVotingMessage('warning', 'Para votar necesitas acceder a través del enlace enviado a tu correo electrónico.');
        document.getElementById('votingForm').style.display = 'none';
    }
}

function loadVotingForm() {
    const container = document.getElementById('votingOptions');
    container.innerHTML = '';
    
    if (positions.length === 0) {
        container.innerHTML = '<p>No hay cargos/preguntas disponibles para votar.</p>';
        return;
    }
    
    positions.forEach(position => {
        const positionDiv = document.createElement('div');
        positionDiv.className = 'voting-position';
        positionDiv.innerHTML = `
            <h4>${position.name}</h4>
            <p>${position.description}</p>
            <div class="voting-options">
                ${position.candidates.map(candidate => `
                    <label class="voting-option">
                        <input type="radio" name="vote-${position.id}" value="${candidate}" required>
                        <span>${candidate}</span>
                    </label>
                `).join('')}
            </div>
        `;
        container.appendChild(positionDiv);
    });
}

function handleVoting(e) {
    e.preventDefault();
    
    const urlParams = new URLSearchParams(window.location.search);
    const email = urlParams.get('email');
    
    if (!email) {
        showVotingMessage('error', 'Acceso no válido para votar.');
        return;
    }
    
    // Verificar que no haya votado ya
    if (votes[email]) {
        showVotingMessage('error', 'Ya has votado anteriormente.');
        return;
    }
    
    // Recopilar votos
    const formData = new FormData(e.target);
    const userVotes = {};
    
    positions.forEach(position => {
        const vote = formData.get(`vote-${position.id}`);
        if (vote) {
            userVotes[position.id] = vote;
        }
    });
    
    // Guardar votos
    votes[email] = {
        votes: userVotes,
        timestamp: new Date().toISOString(),
        participant: participants.find(p => p.email === email)
    };
    
    saveVotes();
    showVotingMessage('success', '¡Tu voto ha sido registrado exitosamente! Gracias por participar.');
    
    // Ocultar formulario
    document.getElementById('votingForm').style.display = 'none';
}

function saveVotes() {
    localStorage.setItem('votes', JSON.stringify(votes));
}

function showVotingMessage(type, message) {
    const messageDiv = document.getElementById('votingMessage');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
}

// === ENVÍO DE CORREOS ===

function sendVotingEmails() {
    if (participants.length === 0) {
        showMessage('warning', 'No hay participantes registrados.');
        return;
    }
    
    if (positions.length === 0) {
        showMessage('warning', 'No hay cargos/preguntas configurados.');
        return;
    }
    
    const baseUrl = window.location.origin + window.location.pathname;
    const emailList = participants.map(participant => {
        const votingUrl = `${baseUrl}?email=${encodeURIComponent(participant.email)}`;
        return `Para: ${participant.email}\nNombre: ${participant.nombre} ${participant.apellido}\nEnlace de votación: ${votingUrl}`;
    }).join('\n\n');
    
    // Crear modal con la información
    const modal = document.createElement('div');
    modal.innerHTML = `
        <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; justify-content: center; align-items: center;">
            <div style="background: white; padding: 2rem; border-radius: 8px; max-width: 600px; width: 90%; max-height: 80%; overflow-y: auto;">
                <h3>Enlaces de Votación Generados</h3>
                <p>Copie y envíe estos enlaces por correo electrónico a cada participante:</p>
                <textarea style="width: 100%; height: 300px; margin: 1rem 0; padding: 1rem; border: 1px solid #ddd; font-family: monospace;">${emailList}</textarea>
                <button onclick="this.closest('div').parentNode.remove()" class="btn btn-primary">Cerrar</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    showMessage('success', 'Enlaces de votación generados. Por favor, envíelos manualmente por correo electrónico.');
}

// === RESULTADOS ===

function loadResults() {
    loadParticipationStats();
    loadVotingResults();
}

function loadParticipationStats() {
    const container = document.getElementById('participationStats');
    const totalParticipants = participants.length;
    const totalVotes = Object.keys(votes).length;
    const participationRate = totalParticipants > 0 ? ((totalVotes / totalParticipants) * 100).toFixed(1) : 0;
    
    container.innerHTML = `
        <div class="stat-item">
            <div class="stat-value">${totalParticipants}</div>
            <div class="stat-label">Participantes Registrados</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${totalVotes}</div>
            <div class="stat-label">Votos Recibidos</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${participationRate}%</div>
            <div class="stat-label">Tasa de Participación</div>
        </div>
        <div class="stat-item">
            <div class="stat-value">${positions.length}</div>
            <div class="stat-label">Cargos/Preguntas</div>
        </div>
    `;
}

function loadVotingResults() {
    const container = document.getElementById('resultsCharts');
    container.innerHTML = '';
    
    if (positions.length === 0) {
        container.innerHTML = '<p>No hay cargos/preguntas configurados.</p>';
        return;
    }
    
    positions.forEach(position => {
        const results = calculatePositionResults(position.id);
        const chartDiv = document.createElement('div');
        chartDiv.className = 'chart-item';
        
        chartDiv.innerHTML = `
            <div class="chart-title">${position.name}</div>
            ${results.map(result => `
                <div class="chart-bar">
                    <div class="chart-label">
                        <span>${result.candidate}</span>
                        <span>${result.votes} votos (${result.percentage}%)</span>
                    </div>
                    <div class="chart-progress">
                        <div class="chart-fill" style="width: ${result.percentage}%"></div>
                    </div>
                </div>
            `).join('')}
        `;
        
        container.appendChild(chartDiv);
    });
}

function calculatePositionResults(positionId) {
    const position = positions.find(p => p.id === positionId);
    if (!position) return [];
    
    const voteCounts = {};
    position.candidates.forEach(candidate => {
        voteCounts[candidate] = 0;
    });
    
    // Contar votos
    Object.values(votes).forEach(vote => {
        if (vote.votes && vote.votes[positionId]) {
            const candidate = vote.votes[positionId];
            if (voteCounts.hasOwnProperty(candidate)) {
                voteCounts[candidate]++;
            }
        }
    });
    
    const totalVotes = Object.values(voteCounts).reduce((sum, count) => sum + count, 0);
    
    // Crear array de resultados ordenado por votos
    return Object.entries(voteCounts)
        .map(([candidate, votes]) => ({
            candidate,
            votes,
            percentage: totalVotes > 0 ? ((votes / totalVotes) * 100).toFixed(1) : 0
        }))
        .sort((a, b) => b.votes - a.votes);
}

// === UTILIDADES ===

function showMessage(type, message) {
    // Remover mensajes anteriores
    const existingMessages = document.querySelectorAll('.message:not(#votingMessage)');
    existingMessages.forEach(msg => msg.remove());
    
    // Crear nuevo mensaje
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.textContent = message;
    
    // Insertar al inicio de la sección activa
    const activeSection = document.querySelector('.section.active .container');
    if (activeSection) {
        activeSection.insertBefore(messageDiv, activeSection.firstChild);
        
        // Auto-remover después de 5 segundos
        setTimeout(() => {
            messageDiv.remove();
        }, 5000);
    }
}

// Función para exportar datos (útil para debugging)
function exportData() {
    const data = {
        participants,
        positions,
        votes,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'encuesta-data.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

// Función para importar datos
function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (data.participants) participants = data.participants;
            if (data.positions) positions = data.positions;
            if (data.votes) votes = data.votes;
            
            saveParticipants();
            savePositions();
            saveVotes();
            
            loadParticipants();
            loadPositions();
            loadResults();
            
            showMessage('success', 'Datos importados exitosamente.');
        } catch (error) {
            showMessage('error', 'Error al importar los datos. Verifique que el archivo sea válido.');
        }
    };
    
    reader.readAsText(file);
}

// Función para limpiar todos los datos
function clearAllData() {
    if (confirm('¿Está seguro de que desea eliminar TODOS los datos? Esta acción no se puede deshacer.')) {
        localStorage.clear();
        participants = [];
        positions = [];
        votes = {};
        
        loadParticipants();
        loadPositions();
        loadResults();
        
        showMessage('success', 'Todos los datos han sido eliminados.');
    }
}