/*js do site */

// Dados de exemplo para as postagens
const samplePosts = [
  {
    title: "Poluição do Ar na Cidade",
    category: "Poluição",
    description:
      "São Paulo tem enfrentado níveis alarmantes de poluição do ar ultimamente. É crucial que tomemos medidas para reduzir as emissões de veículos e indústrias.",
    location: "São Paulo, SP",
    image: "https://jornaldia.com.br/wp-content/uploads/2024/09/qualidade-do-ar.webp",
    date: "15/10/2023",
  },
  {
    title: "Queimadas",
    category: "Poluição",
    description:
      "Jundiaí está sofrendo com queimadas frequentes que afetam a qualidade do ar e a saúde dos moradores. Precisamos de políticas mais rigorosas para combater esse problema.",
    location: "Jundiaí, SP",
    image:"https://s2-g1.glbimg.com/7z33oM0DWh-XnFQU6DmmOHlsEbs=/1600x0/filters:format(jpeg)/https://i.s3.glbimg.com/v1/AUTH_59edd422c0c84a879bd37670ae4f538a/internal_photos/bs/2024/d/d/84QXGSR1KL948OU6GF0g/whatsapp-image-2024-09-09-at-16.59.02.jpeg",
    date: "10/10/2023",
  },
  {
    title: "Descarte de resíduo incorreto",
    category: "Descarte",
    description:
      "Campo Limpo tem enfrentado problemas com o descarte inadequado de resíduos sólidos. É essencial promover a conscientização sobre reciclagem e descarte correto.",
    location: "Campo Limpo, SP",
    image:"https://tse1.mm.bing.net/th/id/OIP.Ve79TtsQnzcoiTIS6pVvaAHaFA?cb=12ucfimg=1&rs=1&pid=ImgDetMain&o=7&rm=3",
    date: "05/10/2023",
  },
];

// Função para converter arquivo em Base64
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
}

function obterLocalizacao() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      async function (position) {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        // Exibe coordenadas no campo de localização
        document.getElementById("action-location").value = `Lat: ${latitude}, Long: ${longitude}`;

        // Opcional: converter coordenadas em endereço com API externa
        const endereco = await converterCoordenadasParaEndereco(latitude, longitude);
        if (endereco) {
          document.getElementById("action-location").value = endereco;
        }
      },
      function (error) {
        alert("Não foi possível obter sua localização.");
        console.error(error);
      }
    );
  } else {
    alert("Geolocalização não é suportada neste navegador.");
  }
}

async function converterCoordenadasParaEndereco(lat, lon) {
  const apiKey = "SUA_CHAVE_API";
  const url = `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lon}&key=${apiKey}`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    return data.results[0].formatted;
  } catch (error) {
    console.error("Erro ao converter coordenadas:", error);
    return null;
  }
}

function closeLoginPopup() {
  document.getElementById("loginPopup").style.display = "none";
}

// Função para obter as postagens do localStorage ou usar as padrão
function getPosts() {
  const savedPosts = localStorage.getItem('sustainabilityPosts');
  if (savedPosts) {
    try {
      return JSON.parse(savedPosts);
    } catch (error) {
      console.error('Erro ao carregar posts:', error);
      return samplePosts;
    }
  } else {
    // Salva as postagens padrão no localStorage na primeira vez
    savePosts(samplePosts);
    return samplePosts;
  }
}

// Função para salvar as postagens no localStorage
function savePosts(posts) {
  localStorage.setItem('sustainabilityPosts', JSON.stringify(posts));
}

// Função para renderizar as postagens
function renderPosts() {
  const postsContainer = document.getElementById("posts-container");
  postsContainer.innerHTML = "";

  const currentPosts = getPosts();

  currentPosts.forEach((post) => {
    const postElement = document.createElement("div");
    postElement.className = "post-card";
    postElement.innerHTML = `
      <div class="post-image" style="background-image: url('${post.image}')"></div>
      <div class="post-content">
        <h3>${post.title}</h3>
        <div class="post-meta">
          <span><i class="fas fa-tag"></i> ${post.category}</span>
          <span><i class="fas fa-calendar"></i> ${post.date}</span>
        </div>
        <p>${post.description}</p>
        <p><i class="fas fa-map-marker-alt"></i> ${post.location}</p>
      </div>
    `;
    postsContainer.appendChild(postElement);
  });
}

// Função para mascarar CEP
function mascararCEP(input) {
  let value = input.value.replace(/\D/g, '');
  if (value.length > 5) {
    value = value.substring(0, 5) + '-' + value.substring(5, 8);
  }
  input.value = value;
}

// Função para lidar com tecla Enter no CEP
function handleKeyPress(event) {
  if (event.key === 'Enter') {
    event.preventDefault();
  }
}

// Função para adicionar nova postagem
function setupFormListener() {
  const form = document.getElementById("sustainability-form");
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      const title = document.getElementById("action-title").value;
      const category = document.getElementById("action-category").value;
      const description = document.getElementById("action-description").value;
      const location = document.getElementById("action-location").value;
      const cep = document.getElementById("action-locationCEP").value;
      const imageUrl = document.getElementById("action-image").value;
      const imageFile = document.getElementById("action-image-file").files[0];

      let finalImageUrl = imageUrl;

      // Processar imagem anexada
      if (imageFile) {
        try {
          // Converter imagem para Base64
          finalImageUrl = await fileToBase64(imageFile);
        } catch (error) {
          console.error('Erro ao processar imagem:', error);
          alert('Erro ao processar a imagem. Tente novamente.');
          return;
        }
      }

      if (title && category && description) {
        // Combinar CEP com localização se ambos existirem
        let finalLocation = location;
        if (cep && location) {
          finalLocation = `${location} - CEP: ${cep}`;
        } else if (cep) {
          finalLocation = `CEP: ${cep}`;
        } else if (location) {
          finalLocation = location;
        } else {
          finalLocation = "Local não informado";
        }

        const dadosFormulario = {
          title,
          category,
          description,
          location: finalLocation,
          image: finalImageUrl,
          cep: cep
        };

        // Verificar se está online
        if (sincronizador && sincronizador.online) {
          // Online: processar normalmente
          const newPost = {
            title,
            category,
            description,
            location: finalLocation,
            image: finalImageUrl,
            date: new Date().toLocaleDateString("pt-BR"),
          };

          // Obter postagens atuais, adicionar nova e salvar
          const currentPosts = getPosts();
          currentPosts.unshift(newPost);
          savePosts(currentPosts);
          
          renderPosts();

          // Mostrar mensagem de sucesso
          sincronizador.mostrarConfirmacao("Sua denúncia foi enviada com sucesso!");

        } else {
          // Offline: salvar como pendente
          const denunciaPendente = sincronizador.criarDenunciaFormulario(dadosFormulario);
          
          // Também salvar localmente para exibição imediata
          const newPost = {
            title: `${title} (Offline - Pendente)`,
            category,
            description: `${description}\n\n🔴 Esta denúncia está aguardando sincronização com o servidor.`,
            location: finalLocation,
            image: finalImageUrl,
            date: new Date().toLocaleDateString("pt-BR"),
          };

          const currentPosts = getPosts();
          currentPosts.unshift(newPost);
          savePosts(currentPosts);
          
          renderPosts();

          sincronizador.mostrarConfirmacao("Denúncia salva offline! Será enviada automaticamente quando a conexão for restaurada.");
        }

        // Limpar o formulário
        this.reset();

      } else {
        alert(
          "Por favor, preencha pelo menos a Abertura de Ticket Ambiental, Tipo de Problema e Descrição do Ticket."
        );
      }
    });
  }
}

// Função para limpar todas as postagens (opcional - para desenvolvimento)
// Função para limpar todas as postagens
// Função para limpar todas as postagens
function clearAllPosts() {
  if (confirm("Tem certeza que deseja limpar todas as postagens? Esta ação não pode ser desfeita.")) {
    try {
      console.log('Iniciando limpeza de postagens...');
      
      // Limpar do localStorage
      localStorage.removeItem('sustainabilityPosts');
      console.log('LocalStorage limpo');
      
      // Recarregar as postagens padrão
      savePosts(samplePosts);
      console.log('Postagens padrão recarregadas');
      
      // Renderizar novamente
      renderPosts();
      console.log('Postagens renderizadas');
      
      // Mostrar confirmação
      alert("Todas as postagens foram limpas com sucesso!");
      
    } catch (error) {
      console.error('Erro ao limpar postagens:', error);
      alert('Erro ao limpar postagens. Tente novamente.');
    }
  }
}

/*  SISTEMA DE SINCRONIZAÇÃO OFFLINE ===== */

class SincronizacaoOffline {
  constructor() {
    this.pendentes = [];
    this.sincronizadas = 0;
    this.online = true;
    this.init();
  }

  init() {
    // Carregar denúncias pendentes do localStorage
    this.carregarPendentes();
    
    // Carregar contador de sincronizadas
    this.sincronizadas = parseInt(localStorage.getItem('denunciasSincronizadas') || '0');
    
    // Verificar status da conexão real
    this.verificarConexaoReal();
    
    // Configurar listeners de rede
    window.addEventListener('online', () => this.voltarOnline());
    window.addEventListener('offline', () => this.ficarOffline());
    
    // Sincronizar automaticamente a cada 30 segundos se online
    setInterval(() => {
      if (this.online && this.pendentes.length > 0) {
        this.sincronizar();
      }
    }, 30000);
    
    // Atualizar UI inicial
    this.atualizarUI();
  }

  carregarPendentes() {
    try {
      const salvo = localStorage.getItem('denunciasPendentes');
      if (salvo) {
        this.pendentes = JSON.parse(salvo);
        console.log('Denúncias pendentes carregadas:', this.pendentes.length);
      }
    } catch (error) {
      console.error('Erro ao carregar denúncias pendentes:', error);
      this.pendentes = [];
    }
  }

  salvarPendentes() {
    try {
      localStorage.setItem('denunciasPendentes', JSON.stringify(this.pendentes));
      console.log('Denúncias pendentes salvas:', this.pendentes.length);
    } catch (error) {
      console.error('Erro ao salvar denúncias pendentes:', error);
    }
    this.atualizarUI();
  }

  verificarConexaoReal() {
    this.online = navigator.onLine;
    this.atualizarStatusUI();
  }

  ficarOffline() {
    this.online = false;
    this.atualizarStatusUI();
    this.adicionarLog('🔴 Conexão perdida - Modo offline ativado');
  }

  voltarOnline() {
    this.online = true;
    this.atualizarStatusUI();
    this.adicionarLog('🟢 Conexão restaurada - Sincronizando...');
    
    // Sincronizar automaticamente ao voltar online
    setTimeout(() => this.sincronizar(), 2000);
  }

  criarDenunciaFormulario(dadosFormulario) {
    const denuncia = {
      id: 'form_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      titulo: dadosFormulario.title || 'Denúncia sem título',
      categoria: dadosFormulario.category || 'Outro',
      descricao: dadosFormulario.description || 'Sem descrição',
      localizacao: dadosFormulario.location || 'Local não informado',
      cep: dadosFormulario.cep || '',
      imagem: dadosFormulario.image || '',
      data: new Date().toLocaleString('pt-BR'),
      timestamp: Date.now(),
      status: 'pendente',
      origem: 'formulario'
    };

    this.pendentes.push(denuncia);
    this.salvarPendentes();
    
    this.adicionarLog(`📝 Nova denúncia do formulário: "${denuncia.titulo}"`);
    
    return denuncia;
  }

  processarDenunciaSincronizada(denuncia) {
    // Adicionar à lista de postagens principais
    const newPost = {
      title: denuncia.titulo,
      category: denuncia.categoria,
      description: denuncia.descricao,
      location: denuncia.localizacao,
      image: denuncia.imagem || '',
      date: new Date().toLocaleDateString("pt-BR"),
    };

    const currentPosts = getPosts();
    
    // Remover versão offline se existir
    const postsAtualizados = currentPosts.filter(post => 
      !post.title.includes('(Offline - Pendente)') || 
      !post.description.includes(denuncia.descricao)
    );
    
    // Adicionar versão sincronizada
    postsAtualizados.unshift(newPost);
    savePosts(postsAtualizados);
    
    // Re-renderizar se estiver na página correta
    if (document.getElementById('posts-container')) {
      renderPosts();
    }
  }

  criarDenunciaOffline() {
    const categorias = ['Poluição', 'Descarte', 'Desmatamento', 'Queimada', 'Fauna', 'Água'];
    const locais = ['Parque Central', 'Rio local', 'Área verde', 'Centro urbano', 'Zona rural'];
    const problemas = [
      'Acúmulo de lixo em área pública',
      'Despejo irregular de resíduos',
      'Foco de poluição no rio',
      'Queimada irregular',
      'Maus-tratos a animais',
      'Vazamento de esgoto'
    ];
    
    const categoria = categorias[Math.floor(Math.random() * categorias.length)];
    const local = locais[Math.floor(Math.random() * locais.length)];
    const problema = problemas[Math.floor(Math.random() * problemas.length)];
    
    const denuncia = {
      id: 'offline_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      titulo: `Denúncia: ${problema}`,
      categoria: categoria,
      descricao: `Problema ambiental identificado em ${local}. ${problema}. Esta denúncia foi criada em modo offline.`,
      localizacao: local,
      data: new Date().toLocaleString('pt-BR'),
      timestamp: Date.now(),
      status: 'pendente',
      origem: 'demo'
    };

    this.pendentes.push(denuncia);
    this.salvarPendentes();
    
    this.adicionarLog(`📱 Nova denúncia offline: "${denuncia.titulo}"`);
    
    // Mostrar confirmação visual
    this.mostrarConfirmacao(`Denúncia "${denuncia.titulo}" salva offline!`);
    
    return denuncia;
  }

  async sincronizar() {
    if (!this.online) {
      this.adicionarLog('❌ Não é possível sincronizar - Modo offline');
      return;
    }

    if (this.pendentes.length === 0) {
      this.adicionarLog('ℹ️ Nenhuma denúncia pendente para sincronizar');
      return;
    }

    this.adicionarLog(`🔄 Iniciando sincronização de ${this.pendentes.length} denúncia(s)...`);
    
    // Mostrar indicador de processamento
    this.mostrarProcessando(true);
    
    const sucessos = [];
    const falhas = [];
    
    // Fazer cópia da array para evitar modificações durante iteração
    const pendentesParaSincronizar = [...this.pendentes];
    
    for (const denuncia of pendentesParaSincronizar) {
      try {
        // Simular envio para servidor com timeout
        await this.enviarParaServidor(denuncia);
        sucessos.push(denuncia);
        
        // Remover da lista de pendentes
        this.pendentes = this.pendentes.filter(p => p.id !== denuncia.id);
        
        this.adicionarLog(`✅ Sincronizada: ${denuncia.titulo}`);
        
        // Atualizar contador de sincronizadas
        this.sincronizadas++;
        localStorage.setItem('denunciasSincronizadas', this.sincronizadas.toString());
        
        // Processar a denúncia sincronizada na lista principal
        this.processarDenunciaSincronizada(denuncia);
        
      } catch (error) {
        falhas.push(denuncia);
        this.adicionarLog(`❌ Falha: ${denuncia.titulo} (${error.message})`);
      }
      
      // Pequena pausa entre requisições para efeito visual
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    // Salvar lista atualizada de pendentes
    this.salvarPendentes();
    
    // Esconder indicador de processamento
    this.mostrarProcessando(false);
    
    // Mostrar resumo
    this.adicionarLog(`📊 Sincronização completa: ${sucessos.length} sucesso(s), ${falhas.length} falha(s)`);
    
    if (sucessos.length > 0) {
      this.mostrarConfirmacao(`${sucessos.length} denúncia(s) sincronizada(s) com sucesso!`);
    }
    
    if (falhas.length > 0) {
      this.mostrarErro(`${falhas.length} denúncia(s) falharam e permanecem pendentes`);
    }
    
    // Atualizar contadores
    this.atualizarUI();
  }

  async enviarParaServidor(denuncia) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // 15% de chance de falha para demonstração (era 20%)
        if (Math.random() < 0.15) {
          reject(new Error('Servidor indisponível'));
        } else {
          // Simular resposta do servidor
          resolve({ 
            success: true, 
            id: denuncia.id,
            serverId: 'srv_' + Math.random().toString(36).substr(2, 8),
            timestamp: new Date().toISOString()
          });
        }
      }, 1500);
    });
  }

  atualizarStatusUI() {
    const statusIndicator = document.getElementById('statusIndicator');
    const statusText = document.getElementById('statusText');
    const connectionLine = document.getElementById('connectionLine');
    const connectionStatus = document.getElementById('connectionStatus');
    const localSync = document.getElementById('localSyncStatus');
    const cloudSync = document.getElementById('cloudSyncStatus');
    const cloudServer = document.getElementById('cloudServer');

    if (!statusIndicator) return;

    if (this.online) {
      statusIndicator.className = 'status-indicator online';
      statusText.textContent = 'Conectado';
      connectionLine.className = 'connection-line';
      connectionStatus.className = 'connection-status';
      connectionStatus.textContent = '🟢 Online';
      localSync.textContent = this.pendentes.length > 0 ? '🟡 Pendente' : '🟢 Sincronizado';
      localSync.className = 'sync-status ' + (this.pendentes.length > 0 ? 'pending' : 'synced');
      cloudSync.textContent = '🟢 Conectado';
      cloudSync.className = 'sync-status synced';
      cloudServer.classList.remove('offline');
    } else {
      statusIndicator.className = 'status-indicator offline';
      statusText.textContent = 'Offline';
      connectionLine.className = 'connection-line offline';
      connectionStatus.className = 'connection-status offline';
      connectionStatus.textContent = '🔴 Offline';
      localSync.textContent = '🟡 Modo Offline';
      localSync.className = 'sync-status pending';
      cloudSync.textContent = '🔴 Desconectado';
      cloudSync.className = 'sync-status offline';
      cloudServer.classList.add('offline');
    }
  }

  atualizarUI() {
    const pendingCount = document.getElementById('pendingCount');
    const receivedCount = document.getElementById('receivedCount');
    const pendingBadge = document.getElementById('pendingBadge');

    if (pendingCount) pendingCount.textContent = this.pendentes.length;
    if (receivedCount) receivedCount.textContent = this.sincronizadas;
    if (pendingBadge) pendingBadge.textContent = this.pendentes.length;
    
    this.atualizarStatusUI();
  }

  adicionarLog(mensagem) {
    const logEntries = document.getElementById('logEntries');
    if (!logEntries) return;

    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString('pt-BR')}] ${mensagem}`;
    logEntries.appendChild(entry);
    logEntries.scrollTop = logEntries.scrollHeight;
  }

  mostrarProcessando(mostrar) {
    const syncBtn = document.getElementById('syncNow');
    if (syncBtn) {
      if (mostrar) {
        syncBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sincronizando...';
        syncBtn.disabled = true;
      } else {
        syncBtn.innerHTML = '<i class="fas fa-sync"></i> Sincronizar Agora';
        syncBtn.disabled = false;
      }
    }
  }

  mostrarConfirmacao(mensagem) {
    // Criar notificação temporária
    const notificacao = document.createElement('div');
    notificacao.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #90ee90;
      color: #006400;
      padding: 1rem 1.5rem;
      border-radius: 5px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10000;
      font-weight: bold;
      max-width: 300px;
    `;
    notificacao.textContent = mensagem;
    document.body.appendChild(notificacao);

    setTimeout(() => {
      document.body.removeChild(notificacao);
    }, 3000);
  }

  mostrarErro(mensagem) {
    // Criar notificação de erro temporária
    const notificacao = document.createElement('div');
    notificacao.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #ff6b6b;
      color: #8b0000;
      padding: 1rem 1.5rem;
      border-radius: 5px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      z-index: 10000;
      font-weight: bold;
      max-width: 300px;
    `;
    notificacao.textContent = mensagem;
    document.body.appendChild(notificacao);

    setTimeout(() => {
      document.body.removeChild(notificacao);
    }, 4000);
  }

  mostrarPendentes() {
    const modal = document.getElementById('pendingModal');
    const list = document.getElementById('pendingList');
    
    if (!modal || !list) return;
    
    list.innerHTML = '';
    
    if (this.pendentes.length === 0) {
      list.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">Nenhuma denúncia pendente de sincronização</p>';
    } else {
      this.pendentes.forEach(denuncia => {
        const item = document.createElement('div');
        item.className = 'pending-item';
        item.innerHTML = `
          <h5>${denuncia.titulo}</h5>
          <p><strong>Categoria:</strong> ${denuncia.categoria}</p>
          <p><strong>Local:</strong> ${denuncia.localizacao}</p>
          <p><strong>Criada em:</strong> ${denuncia.data}</p>
          <p><strong>Status:</strong> <span style="color: #d35400;">⏳ Aguardando sincronização</span></p>
        `;
        list.appendChild(item);
      });
    }
    
    modal.style.display = 'block';
  }
}

// Função para verificar pendentes ao iniciar
function verificarPendentesAoIniciar() {
  if (sincronizador && sincronizador.pendentes.length > 0) {
    console.log(`Encontradas ${sincronizador.pendentes.length} denúncias pendentes`);
    
    // Sincronizar automaticamente se estiver online
    if (sincronizador.online) {
      setTimeout(() => {
        sincronizador.sincronizar();
      }, 2000);
    }
  }
}

// Inicializar o sistema de sincronização
let sincronizador;

// Adicionar ao DOMContentLoaded existente
document.addEventListener("DOMContentLoaded", function () {
  // Configurar formulário
  setupFormListener();
  
  // Renderizar postagens
  renderPosts();

  // ===== INICIALIZAR SISTEMA OFFLINE =====
  sincronizador = new SincronizacaoOffline();
  
  // Configurar event listeners para a demo
  const toggleConnection = document.getElementById('toggleConnection');
  const createOfflineReport = document.getElementById('createOfflineReport');
  const syncNow = document.getElementById('syncNow');
  const viewPending = document.getElementById('viewPending');
  const closeModal = document.querySelector('.close-modal');
  const modal = document.getElementById('pendingModal');

  // Debug: Verificar se elementos foram encontrados
  console.log('Elementos encontrados:', {
    toggleConnection: !!toggleConnection,
    createOfflineReport: !!createOfflineReport,
    syncNow: !!syncNow,
    viewPending: !!viewPending
  });

  if (toggleConnection) {
    toggleConnection.addEventListener('click', function() {
      sincronizador.online = !sincronizador.online;
      if (sincronizador.online) {
        sincronizador.voltarOnline();
        toggleConnection.textContent = 'Simular Offline';
        toggleConnection.classList.remove('btn-warning');
        toggleConnection.classList.add('btn-danger');
      } else {
        sincronizador.ficarOffline();
        toggleConnection.textContent = 'Voltar Online';
        toggleConnection.classList.remove('btn-danger');
        toggleConnection.classList.add('btn-warning');
      }
    });
  }

  if (createOfflineReport) {
    createOfflineReport.addEventListener('click', function() {
      console.log('Criando denúncia offline...');
      sincronizador.criarDenunciaOffline();
    });
  }

  if (syncNow) {
    syncNow.addEventListener('click', function() {
      console.log('Iniciando sincronização manual...');
      sincronizador.sincronizar();
    });
  }

  if (viewPending) {
    viewPending.addEventListener('click', function() {
      console.log('Abrindo modal de pendentes...');
      sincronizador.mostrarPendentes();
    });
  }

  if (closeModal && modal) {
    closeModal.addEventListener('click', function() {
      modal.style.display = 'none';
    });

    window.addEventListener('click', function(event) {
      if (event.target === modal) {
        modal.style.display = 'none';
      }
    });
  }

  // Verificar pendentes ao iniciar
  setTimeout(() => {
    verificarPendentesAoIniciar();
  }, 1000);

  // Configurar menu mobile
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const closeMenu = document.getElementById("close-menu");

  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      navLinks.classList.toggle("active");
    });

    const links = navLinks.querySelectorAll("a");
    links.forEach((link) => {
      link.addEventListener("click", function () {
        navLinks.classList.remove("active");
      });
    });

    if (closeMenu) {
      closeMenu.addEventListener("click", () => {
        navLinks.classList.remove("active");
      });
    }
  }

  // Login button functionality
  const loginLink = document.querySelector('a[href="#login"]');
  const loginPopup = document.getElementById("loginPopup");

  if (loginLink && loginPopup) {
    loginLink.addEventListener("click", function (e) {
      e.preventDefault();
      loginPopup.style.display = "flex";
    });
  }

  // Formulário de login
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", function(e) {
      e.preventDefault();
      alert("Funcionalidade de login em desenvolvimento!");
      closeLoginPopup();
    });
  }

  // Inicializar chat
  initializeChat();

  // Inicializar clima
  initializeWeather();

  // Fechar popups com Escape
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
      if (chatActive) {
        closeChat();
      }
      if (weatherPopup && weatherPopup.style.display === 'block') {
        weatherPopup.style.display = "none";
      }
      if (loginPopup && loginPopup.style.display === 'flex') {
        closeLoginPopup();
      }

      // Configurar botão de limpar postagens
      function setupClearPostsButton() {
      // Procurar o botão pelo texto
      const buttons = document.querySelectorAll('button');
      buttons.forEach(button => {
        if (button.textContent.includes('Limpar Todas as Postagens')) {
          // Remover o onclick antigo do HTML
          button.removeAttribute('onclick');
          // Adicionar event listener
          button.addEventListener('click', function(e) {
            e.preventDefault();
            clearAllPosts();
          });
          console.log('Botão de limpar postagens configurado');
        }
  });
}

// Chamar a função para configurar o botão
setupClearPostsButton();
    }
  });
});

/* js do chat */

// Elementos DOM
let modalChat, userInput, messagesContainer, typingIndicator, inactivityMessage;

// Variáveis de estado
let inactivityTimeout;
let chatActive = false;

// Inicializar elementos do chat
function initializeChat() {
  modalChat = document.getElementById("chatModal");
  userInput = document.getElementById("user-input");
  messagesContainer = document.getElementById("messages");
  typingIndicator = document.getElementById("typingIndicator");
  inactivityMessage = document.getElementById("inactivityMessage");

  // Configurar event listeners do chat
  if (document.getElementById("openChatBtn")) {
    document.getElementById("openChatBtn").addEventListener("click", openChat);
  }

  if (document.getElementById("closeBtn")) {
    document.getElementById("closeBtn").addEventListener("click", closeChat);
  }

  if (document.getElementById("sendBtn")) {
    document.getElementById("sendBtn").addEventListener("click", sendMessage);
  }

  // Fechar chat ao clicar fora da área do chat
  if (modalChat) {
    modalChat.addEventListener("click", (e) => {
      if (e.target === modalChat) {
        closeChat();
      }
    });
  }

  // Event listeners para interação do usuário
  if (userInput) {
    userInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        sendMessage();
      }
      // Reiniciar timer a cada interação
      startInactivityTimer();
    });

    userInput.addEventListener("input", function () {
      startInactivityTimer();
    });
  }
}

// Abrir chat
function openChat() {
  if (!modalChat) return;
  
  modalChat.style.display = "block";
  chatActive = true;
  
  if (userInput) {
    userInput.focus();
  }

  // Limpar mensagens anteriores
  if (messagesContainer) {
    messagesContainer.innerHTML = "";
  }

  // Mensagens de boas-vindas
  addMessage(
    "Olá! Sou o Caquinho, seu assistente virtual! Como posso ajudar você hoje?",
    "bot"
  );
  addMessage(
    "Caso não precisar mais da minha ajuda, digite 'sair' para finalizar.",
    "bot"
  );

  // Iniciar timer de inatividade
  startInactivityTimer();
}

function closeChat() {
  if (!modalChat) return;
  
  modalChat.style.display = "none";
  
  if (messagesContainer) {
    messagesContainer.innerHTML = "";
  }
  
  if (userInput) {
    userInput.value = "";
  }
  
  chatActive = false;
  clearTimeout(inactivityTimeout);
  closeInactivityMessage();
}

// Timer de inatividade
function startInactivityTimer() {
  clearTimeout(inactivityTimeout);
  inactivityTimeout = setTimeout(() => {
    if (chatActive) {
      showInactivityMessage();

      // Fechar automaticamente após mostrar o aviso
      setTimeout(() => {
        if (chatActive) {
          closeChat();
        }
      }, 30000);
    }
  }, 30000); // 30 segundos de inatividade
}

function showInactivityMessage() {
  if (inactivityMessage) {
    inactivityMessage.style.display = "block";
  }
}

function closeInactivityMessage() {
  if (inactivityMessage) {
    inactivityMessage.style.display = "none";
  }
}

// Enviar mensagem
function sendMessage() {
  if (!userInput) return;
  
  const message = userInput.value.trim();
  if (!message) return;

  addMessage(message, "user");
  userInput.value = "";

  // Mostrar indicador de digitação
  if (typingIndicator) {
    typingIndicator.style.display = "block";
  }

  // Simular resposta do bot
  setTimeout(() => {
    const reply = generateBotReply(message);
    
    if (typingIndicator) {
      typingIndicator.style.display = "none";
    }
    
    addMessage(reply, "bot");

    // Verificar se o usuário quer sair
    if (message.toLowerCase().includes("sair")) {
      setTimeout(() => {
        closeChat();
      }, 2000);
    }
  }, 1000 + Math.random() * 1000); // Tempo de resposta variável

  // Reiniciar timer de inatividade
  startInactivityTimer();
}

// Adicionar mensagem ao chat
function addMessage(text, sender) {
  if (!messagesContainer) return;
  
  const messageDiv = document.createElement("div");
  messageDiv.className = `message ${sender}`;
  messageDiv.textContent = text;
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Gerar resposta do bot
function generateBotReply(userMessage) {
  const lowerMessage = userMessage.toLowerCase();

  if (lowerMessage.includes("ajuda") || lowerMessage.includes("help")) {
    return "Claro! Estou aqui para ajudar. Posso ajudar com:\n- Informações sobre problemas ambientais\n- Como reportar ocorrências\n- Dicas de sustentabilidade\nO que você precisa?";
  }
  
  if (lowerMessage.includes("sair") || lowerMessage.includes("exit") || lowerMessage.includes("tchau")) {
    return "Até mais! Foi bom conversar com você. Volte sempre que precisar!";
  }
  
  if (lowerMessage.includes("olá") || lowerMessage.includes("oi") || lowerMessage.includes("ola") || lowerMessage.includes("hello")) {
    return "Olá! Como posso ajudá-lo hoje?";
  }
  
  if (lowerMessage.includes("nome")) {
    return "Meu nome é Caquinho! Sou seu assistente virtual especializado em questões ambientais.";
  }
  
  if (lowerMessage.includes("obrigado") || lowerMessage.includes("obrigada") || lowerMessage.includes("thanks")) {
    return "De nada! Estou aqui para ajudar. Fico feliz em poder contribuir!";
  }
  
  if (lowerMessage.includes("poluição") || lowerMessage.includes("poluicao")) {
    return "A poluição é um grande problema ambiental. Você pode reportar casos de poluição do ar, água ou solo através do formulário 'Reportar Tickets' no site.";
  }
  
  if (lowerMessage.includes("denúncia") || lowerMessage.includes("denuncia") || lowerMessage.includes("reportar")) {
    return "Para fazer uma denúncia ambiental, vá até a seção 'Reportar Tickets' e preencha o formulário com:\n- Localização\n- Tipo do problema\n- Descrição detalhada\n- Fotos (se possível)";
  }
  
  if (lowerMessage.includes("sustentabilidade") || lowerMessage.includes("sustentavel")) {
    return "Algumas dicas de sustentabilidade:\n- Reduza o consumo de plástico\n- Separe o lixo para reciclagem\n- Economize água e energia\n- Use transporte sustentável\n- Plante árvores";
  }

  return "Desculpe, ainda estou aprendendo a responder isso. Pode reformular sua pergunta ou digitar 'ajuda' para ver o que posso fazer por você!";
}

/* Funcionalidade do Popup do Clima */

// Elementos do clima
let weatherBtn, weatherPopup, closeWeather;

function initializeWeather() {
  weatherBtn = document.getElementById("weatherBtn");
  weatherPopup = document.getElementById("weatherPopup");
  closeWeather = document.getElementById("closeWeather");

  // Abrir popup do clima
  if (weatherBtn) {
    weatherBtn.addEventListener("click", function() {
      if (weatherPopup) {
        weatherPopup.style.display = "block";
      }
    });
  }

  // Fechar popup do clima
  if (closeWeather) {
    closeWeather.addEventListener("click", function() {
      if (weatherPopup) {
        weatherPopup.style.display = "none";
      }
    });
  }

  // Fechar popup ao clicar fora
  window.addEventListener("click", function(event) {
    if (weatherPopup && event.target === weatherPopup) {
      weatherPopup.style.display = "none";
    }
  });
}