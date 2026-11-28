document.addEventListener('DOMContentLoaded', () => {
    // CONFIGURAÇÃO DO WHATSAPP DA LOJA E SENHA DO ADMINISTRADOR
    const WHATSAPP_LOJA = '5511999999999';
    const SENHA_ADMIN = 'lefacar2026';
    const STORAGE_KEY = 'lefacar_agendamentos_v4';

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Fallback inteligente de imagem
    const fallbacks = [
        './assets/img/principal.jpg',
        './assets/img/principal.png',
        './assets/img/img-principal.jpg',
        './assets/img/img-principal.png',
        './assets/img/logotipo.png'
    ];

    document.querySelectorAll('.smart-img').forEach(img => {
        let attempt = 0;
        img.addEventListener('error', () => {
            attempt++;
            if (attempt < fallbacks.length) {
                img.src = fallbacks[attempt];
            }
        });
    });

    // Destaque ativo no Menu Inferior Mobile
    const bottomNavItems = document.querySelectorAll('.bottom-nav-item');
    bottomNavItems.forEach(item => {
        item.addEventListener('click', () => {
            bottomNavItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // ================= ANIMAÇÃO DE LIMPEZA E BRILHO NO CARRO =================
    const washStage = document.getElementById('wash-stage');

    if (washStage) {
        let autoMode = true;
        let startTime = null;
        const cycleDuration = 4200;

        const setScanPosition = (percent, opacity = 1) => {
            const clamped = Math.max(0, Math.min(100, percent));
            washStage.style.setProperty('--scan-pos', `${clamped}%`);
            washStage.style.setProperty('--beam-opacity', opacity);
        };

        const animateWash = (timestamp) => {
            if (!startTime) startTime = timestamp;

            if (autoMode) {
                const elapsed = (timestamp - startTime) % cycleDuration;
                const progress = elapsed / cycleDuration;

                if (progress < 0.62) {
                    const scanPercent = (progress / 0.62) * 100;
                    setScanPosition(scanPercent, 1);
                } else if (progress < 0.90) {
                    setScanPosition(100, 0);
                } else {
                    setScanPosition(0, 0);
                }
            }

            requestAnimationFrame(animateWash);
        };

        requestAnimationFrame(animateWash);

        washStage.addEventListener('mousemove', (e) => {
            autoMode = false;
            const rect = washStage.getBoundingClientRect();
            const relY = ((e.clientY - rect.top) / rect.height) * 100;
            setScanPosition(relY, 1);
        });

        washStage.addEventListener('mouseleave', () => {
            autoMode = true;
            startTime = null;
        });

        washStage.addEventListener('touchmove', (e) => {
            if (e.touches.length > 0) {
                autoMode = false;
                const rect = washStage.getBoundingClientRect();
                const relY = ((e.touches[0].clientY - rect.top) / rect.height) * 100;
                setScanPosition(relY, 1);
            }
        }, { passive: true });

        washStage.addEventListener('touchend', () => {
            autoMode = true;
            startTime = null;
        });
    }

    // ================= TABELA DE SERVIÇOS E PREÇOS POR PORTE DO VEÍCULO =================
    const catalogoServicos = {
        ducha: {
            nome: 'Ducha + Pretinho',
            hatch: {
                tempo: '25 min',
                preco: 'R$ 20,00',
                desc: 'Ideal para tirar a poeira do dia a dia do Hatch e renovar o visual dos pneus.'
            },
            seda: {
                tempo: '25 min',
                preco: 'R$ 25,00',
                desc: 'Ideal para tirar a poeira do dia a dia do Sedã e renovar o visual dos pneus.'
            },
            suv: {
                tempo: '30 min',
                preco: 'R$ 30,00',
                desc: 'Ideal para tirar a poeira do dia a dia da SUV e renovar o visual dos pneus.'
            },
            pickup: {
                tempo: '35 min',
                preco: 'R$ 35,00',
                desc: 'Ideal para tirar a poeira da Pickup e caçamba, renovando o visual dos pneus.'
            }
        },
        tradicional: {
            nome: 'Lavagem Tradicional',
            hatch: {
                tempo: '40 min',
                preco: 'R$ 50,00',
                desc: 'Limpeza completa interna e externa para Hatch com shampoo neutro.'
            },
            seda: {
                tempo: '45 min',
                preco: 'R$ 60,00',
                desc: 'Limpeza completa interna e externa para Sedã com shampoo neutro.'
            },
            suv: {
                tempo: '50 min',
                preco: 'R$ 70,00',
                desc: 'Limpeza completa interna e externa para SUV com shampoo neutro.'
            },
            pickup: {
                tempo: '55 min',
                preco: 'R$ 80,00',
                desc: 'Limpeza completa interna e externa para Pickup com shampoo neutro.'
            }
        },
        tradicional_cera: {
            nome: 'Lavagem Tradicional + Cera',
            hatch: {
                tempo: '50 min',
                preco: 'R$ 70,00',
                desc: 'Todo o cuidado da lavagem tradicional para Hatch com cera protetora de alto brilho.'
            },
            seda: {
                tempo: '55 min',
                preco: 'R$ 80,00',
                desc: 'Todo o cuidado da lavagem tradicional para Sedã com cera protetora de alto brilho.'
            },
            suv: {
                tempo: '1h 00m',
                preco: 'R$ 90,00',
                desc: 'Todo o cuidado da lavagem tradicional para SUV com cera protetora de alto brilho.'
            },
            pickup: {
                tempo: '1h 10m',
                preco: 'R$ 100,00',
                desc: 'Todo o cuidado da lavagem tradicional para Pickup com cera protetora de alto brilho.'
            }
        }
    };

    const nomesPorte = {
        hatch: 'Hatch',
        seda: 'Sedã',
        suv: 'SUV',
        pickup: 'Pickup'
    };

    let porteSelecionado = 'hatch';

    const vehicleBtns = document.querySelectorAll('.vehicle-btn');
    const serviceCards = document.querySelectorAll('.servico-card');

    const atualizarCardsPorPorte = (porte) => {
        serviceCards.forEach(card => {
            const serviceId = card.dataset.serviceId;
            const servico = catalogoServicos[serviceId];
            const dadosPorte = servico?.[porte];
            if (!servico || !dadosPorte) return;

            const tempoEl = card.querySelector('.tempo-texto');
            const descEl = card.querySelector('.servico-desc');
            const porteLabelEl = card.querySelector('.porte-atual-label');
            const precoEl = card.querySelector('.preco-valor');

            if (tempoEl) tempoEl.textContent = dadosPorte.tempo;
            if (descEl) descEl.textContent = dadosPorte.desc;
            if (porteLabelEl) porteLabelEl.textContent = nomesPorte[porte];
            if (precoEl) precoEl.textContent = dadosPorte.preco;

            card.classList.remove('card-update-anim');
            void card.offsetWidth;
            card.classList.add('card-update-anim');
        });
    };

    vehicleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            vehicleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            porteSelecionado = btn.dataset.porte;
            atualizarCardsPorPorte(porteSelecionado);

            const agendaPorte = document.getElementById('agenda-porte');
            if (agendaPorte) {
                agendaPorte.value = porteSelecionado;
                atualizarValorEstimado();
            }
        });
    });

    // ================= PERSISTÊNCIA DE AGENDAMENTOS BLOQUEADOS =================
    const carregarAgendamentos = () => {
        try {
            const salvo = localStorage.getItem(STORAGE_KEY);
            return salvo ? JSON.parse(salvo) : [];
        } catch {
            return [];
        }
    };

    const salvarAgendamentos = (lista) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
        } catch (err) {
            console.error('Erro ao salvar agendamento:', err);
        }
    };

    const horarioEstaBloqueado = (dataFormatada, hora) => {
        const lista = carregarAgendamentos();
        return lista.some(item => item.dataFormatada === dataFormatada && item.horario === hora);
    };

    // ================= AGENDAMENTO (SÁBADO E DOMINGO | 11:00 ÀS 17:00) =================
    const formAgendamento = document.getElementById('form-agendamento');
    const inputNome = document.getElementById('cliente-nome');
    const inputWpp = document.getElementById('cliente-whatsapp');
    const selectPorte = document.getElementById('agenda-porte');
    const selectServico = document.getElementById('agenda-servico');
    const datasContainer = document.getElementById('datas-disponiveis');
    const horariosContainer = document.getElementById('horarios-disponiveis');
    const valorBarContainer = document.getElementById('valor-bar-container');
    const valorLabelEl = document.getElementById('agenda-valor-label');
    const valorEstimadoEl = document.getElementById('agenda-valor-estimado');
    const feedbackEl = document.getElementById('agenda-feedback');

    let dataSelecionadaObj = null;
    let horarioSelecionado = null;

    // Exibe o valor total somente após todos os campos estarem preenchidos
    const verificarCamposPreenchidos = () => {
        const nomeOk = inputNome && inputNome.value.trim().length >= 2;
        const wppOk = inputWpp && inputWpp.value.replace(/\D/g, '').length >= 10;
        const porteOk = selectPorte && selectPorte.value !== '';
        const servicoOk = selectServico && selectServico.value !== '';
        const dataOk = Boolean(dataSelecionadaObj);
        const horaOk = Boolean(horarioSelecionado);

        return nomeOk && wppOk && porteOk && servicoOk && dataOk && horaOk;
    };

    const atualizarValorEstimado = () => {
        const porteKey = selectPorte ? selectPorte.value : 'hatch';
        const servicoKey = selectServico ? selectServico.value : 'tradicional_cera';
        const dadosPorteServico = catalogoServicos[servicoKey]?.[porteKey];

        if (valorLabelEl) {
            valorLabelEl.textContent = `Valor total (${nomesPorte[porteKey]}):`;
        }

        if (valorEstimadoEl && dadosPorteServico) {
            valorEstimadoEl.textContent = dadosPorteServico.preco;
        }

        if (valorBarContainer) {
            if (verificarCamposPreenchidos()) {
                valorBarContainer.classList.remove('hidden');
            } else {
                valorBarContainer.classList.add('hidden');
            }
        }
    };

    if (inputNome) {
        inputNome.addEventListener('input', atualizarValorEstimado);
    }

    if (inputWpp) {
        inputWpp.addEventListener('input', (e) => {
            let v = e.target.value.replace(/\D/g, '').slice(0, 11);
            if (v.length > 6) {
                v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
            } else if (v.length > 2) {
                v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
            } else if (v.length > 0) {
                v = `(${v}`;
            }
            e.target.value = v;
            atualizarValorEstimado();
        });
    }

    // Gera os próximos 4 dias de Sábado (6) e Domingo (0)
    const gerarDatasSabadoDomingo = () => {
        if (!datasContainer) return;
        const diasSemanaNomes = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
        const datasValidas = [];
        const hoje = new Date();
        hoje.setHours(0, 0, 0, 0);

        let cursor = new Date(hoje);
        while (datasValidas.length < 4) {
            const diaSemana = cursor.getDay();
            if (diaSemana === 6 || diaSemana === 0) {
                const dd = String(cursor.getDate()).padStart(2, '0');
                const mm = String(cursor.getMonth() + 1).padStart(2, '0');
                const yyyy = cursor.getFullYear();
                const isHoje = cursor.getTime() === hoje.getTime();

                datasValidas.push({
                    dataFormatada: `${dd}/${mm}/${yyyy}`,
                    dataCurta: `${dd}/${mm}`,
                    diaSemana: isHoje ? `Hoje (${diasSemanaNomes[diaSemana].slice(0, 3)})` : diasSemanaNomes[diaSemana],
                    isHoje
                });
            }
            cursor.setDate(cursor.getDate() + 1);
        }

        datasContainer.innerHTML = datasValidas.map((d, idx) => `
            <button type="button" class="data-slot-btn ${idx === 0 ? 'active' : ''}" data-idx="${idx}">
                <span class="dia-semana">${d.diaSemana}</span>
                <span class="dia-data">${d.dataCurta}</span>
            </button>
        `).join('');

        dataSelecionadaObj = datasValidas[0];

        datasContainer.querySelectorAll('.data-slot-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                datasContainer.querySelectorAll('.data-slot-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                dataSelecionadaObj = datasValidas[Number(btn.dataset.idx)];
                gerarHorariosIntervalo();
                atualizarValorEstimado();
            });
        });
    };

    // Gera horários das 11:00 às 17:00 (intervalos de 40 min)
    const gerarHorariosIntervalo = () => {
        if (!horariosContainer) return;
        const inicioMinutos = 11 * 60;     // 11:00
        const fechamentoMinutos = 17 * 60; // 17:00
        const duracaoMinutos = 40;

        const agora = new Date();
        const minutosAgora = agora.getHours() * 60 + agora.getMinutes();

        const slots = [];
        for (let m = inicioMinutos; m + duracaoMinutos <= fechamentoMinutos; m += duracaoMinutos) {
            const hh = String(Math.floor(m / 60)).padStart(2, '0');
            const mm = String(m % 60).padStart(2, '0');
            const label = `${hh}:${mm}`;

            const passouHora = dataSelecionadaObj?.isHoje && m <= minutosAgora + 15;
            const reservado = dataSelecionadaObj ? horarioEstaBloqueado(dataSelecionadaObj.dataFormatada, label) : false;

            slots.push({
                label,
                indisponivel: passouHora || reservado,
                reservado
            });
        }

        horariosContainer.innerHTML = slots.map(s => `
            <button type="button" class="hora-slot-btn" data-hora="${s.label}" ${s.indisponivel ? 'disabled' : ''} title="${s.reservado ? 'Horário já agendado' : ''}">
                ${s.label}
            </button>
        `).join('');

        const primeiroLivre = slots.find(s => !s.indisponivel);
        horarioSelecionado = primeiroLivre ? primeiroLivre.label : null;

        horariosContainer.querySelectorAll('.hora-slot-btn').forEach(btn => {
            if (btn.dataset.hora === horarioSelecionado) {
                btn.classList.add('active');
            }
            btn.addEventListener('click', () => {
                horariosContainer.querySelectorAll('.hora-slot-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                horarioSelecionado = btn.dataset.hora;
                atualizarValorEstimado();
            });
        });
    };

    if (selectPorte) {
        selectPorte.addEventListener('change', () => {
            porteSelecionado = selectPorte.value;
            vehicleBtns.forEach(b => {
                b.classList.toggle('active', b.dataset.porte === porteSelecionado);
            });
            atualizarCardsPorPorte(porteSelecionado);
            atualizarValorEstimado();
        });
    }

    if (selectServico) {
        selectServico.addEventListener('change', atualizarValorEstimado);
    }

    // Seleciona automaticamente o porte e o serviço ao clicar em "Agendar" nos cards
    document.querySelectorAll('.btn-escolher-servico').forEach(btn => {
        btn.addEventListener('click', () => {
            const serviceKey = btn.dataset.serviceKey;
            if (selectPorte) selectPorte.value = porteSelecionado;
            if (selectServico && serviceKey) selectServico.value = serviceKey;
            atualizarValorEstimado();
        });
    });

    // ================= PAINEL RESTRITO DO ADMINISTRADOR (MODAL) =================
    const btnToggleAdmin = document.getElementById('btn-toggle-admin');
    const adminModalOverlay = document.getElementById('admin-modal-overlay');
    const btnFecharModalAdmin = document.getElementById('btn-fechar-modal-admin');
    const adminLoginBox = document.getElementById('admin-login-box');
    const adminDashboardBox = document.getElementById('admin-dashboard-box');
    const adminSenhaInput = document.getElementById('admin-senha-input');
    const btnAdminEntrar = document.getElementById('btn-admin-entrar');
    const btnAdminSair = document.getElementById('btn-admin-sair');
    const adminLoginErro = document.getElementById('admin-login-erro');
    const adminListaEl = document.getElementById('admin-lista-agendamentos');
    const adminContadorEl = document.getElementById('admin-contador-vagas');

    let adminAutenticado = false;

    const abrirModalAdmin = () => {
        if (!adminModalOverlay) return;
        adminModalOverlay.classList.remove('hidden');
        if (adminAutenticado) {
            adminLoginBox.classList.add('hidden');
            adminDashboardBox.classList.remove('hidden');
            renderizarListaAdmin();
        } else {
            adminDashboardBox.classList.add('hidden');
            adminLoginBox.classList.remove('hidden');
            adminLoginErro.textContent = '';
            setTimeout(() => adminSenhaInput && adminSenhaInput.focus(), 60);
        }
    };

    const fecharModalAdmin = () => {
        if (adminModalOverlay) {
            adminModalOverlay.classList.add('hidden');
        }
    };

    const renderizarListaAdmin = () => {
        if (!adminListaEl) return;
        const lista = carregarAgendamentos();

        if (adminContadorEl) {
            adminContadorEl.textContent = `${lista.length} ${lista.length === 1 ? 'agendado' : 'agendados'}`;
        }

        if (lista.length === 0) {
            adminListaEl.innerHTML = `<div class="admin-vazio">Nenhum horário bloqueado no momento.</div>`;
            return;
        }

        adminListaEl.innerHTML = lista.map(item => `
            <div class="admin-item-card">
                <div class="admin-item-info">
                    <div class="admin-item-top">
                        <span class="admin-tag-horario">${item.diaSemana} • ${item.dataCurta} às ${item.horario}</span>
                        <span class="admin-item-cliente">${item.nome}</span>
                    </div>
                    <span class="admin-item-detalhes">
                        ${item.whatsapp} • ${item.porteNome} • ${item.servicoNome} (${item.valor})
                    </span>
                </div>
                <button type="button" class="btn-cancelar-vaga" data-id="${item.id}">
                    <i data-lucide="x-circle"></i>
                    <span>Cancelar e Liberar</span>
                </button>
            </div>
        `).join('');

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }

        adminListaEl.querySelectorAll('.btn-cancelar-vaga').forEach(btn => {
            btn.addEventListener('click', () => {
                const idCancelar = btn.dataset.id;
                const atualizados = carregarAgendamentos().filter(ag => ag.id !== idCancelar);
                salvarAgendamentos(atualizados);
                renderizarListaAdmin();
                gerarHorariosIntervalo();
                atualizarValorEstimado();
            });
        });
    };

    if (btnToggleAdmin) {
        btnToggleAdmin.addEventListener('click', abrirModalAdmin);
    }

    if (btnFecharModalAdmin) {
        btnFecharModalAdmin.addEventListener('click', fecharModalAdmin);
    }

    if (adminModalOverlay) {
        adminModalOverlay.addEventListener('click', (e) => {
            if (e.target === adminModalOverlay) {
                fecharModalAdmin();
            }
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && adminModalOverlay && !adminModalOverlay.classList.contains('hidden')) {
            fecharModalAdmin();
        }
    });

    const autenticarAdmin = () => {
        const senhaDigitada = adminSenhaInput.value.trim();
        if (senhaDigitada === SENHA_ADMIN) {
            adminAutenticado = true;
            adminLoginErro.textContent = '';
            adminSenhaInput.value = '';
            adminLoginBox.classList.add('hidden');
            adminDashboardBox.classList.remove('hidden');
            renderizarListaAdmin();
        } else {
            adminLoginErro.textContent = 'Senha incorreta. Tente novamente.';
        }
    };

    if (btnAdminEntrar) {
        btnAdminEntrar.addEventListener('click', autenticarAdmin);
    }

    if (adminSenhaInput) {
        adminSenhaInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                autenticarAdmin();
            }
        });
    }

    if (btnAdminSair) {
        btnAdminSair.addEventListener('click', () => {
            adminAutenticado = false;
            adminDashboardBox.classList.add('hidden');
            adminLoginBox.classList.remove('hidden');
        });
    }

    // Inicializa agenda e lista admin
    atualizarCardsPorPorte(porteSelecionado);
    gerarDatasSabadoDomingo();
    gerarHorariosIntervalo();
    atualizarValorEstimado();
    renderizarListaAdmin();

    // Envio do Formulário: Bloqueia o horário, atualiza o painel admin e abre o WhatsApp
    if (formAgendamento) {
        formAgendamento.addEventListener('submit', (e) => {
            e.preventDefault();
            feedbackEl.classList.remove('show');

            const nome = inputNome.value.trim();
            const whatsapp = inputWpp.value.trim();
            const porte = selectPorte.value;
            const servicoKey = selectServico.value;

            if (!nome || whatsapp.replace(/\D/g, '').length < 10) {
                feedbackEl.textContent = 'Preencha seu nome e telefone com DDD.';
                feedbackEl.classList.add('show');
                return;
            }

            if (!dataSelecionadaObj || !horarioSelecionado) {
                feedbackEl.textContent = 'Selecione um dia e um horário disponível.';
                feedbackEl.classList.add('show');
                return;
            }

            if (horarioEstaBloqueado(dataSelecionadaObj.dataFormatada, horarioSelecionado)) {
                feedbackEl.textContent = 'Este horário acabou de ser reservado. Escolha outro.';
                feedbackEl.classList.add('show');
                gerarHorariosIntervalo();
                return;
            }

            const infoServico = catalogoServicos[servicoKey];
            const valorEstimado = infoServico[porte].preco;

            const novoAgendamento = {
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
                nome,
                whatsapp,
                porte,
                porteNome: nomesPorte[porte],
                servicoKey,
                servicoNome: infoServico.nome,
                dataFormatada: dataSelecionadaObj.dataFormatada,
                dataCurta: dataSelecionadaObj.dataCurta,
                diaSemana: dataSelecionadaObj.diaSemana,
                horario: horarioSelecionado,
                valor: valorEstimado
            };

            const listaAtual = carregarAgendamentos();
            listaAtual.push(novoAgendamento);
            salvarAgendamentos(listaAtual);

            const horarioEnviado = horarioSelecionado;
            gerarHorariosIntervalo();
            renderizarListaAdmin();
            atualizarValorEstimado();

            const mensagem = [
                `*AGENDAMENTO - LEFACAR*`,
                ``,
                `*Cliente:* ${nome}`,
                `*Telefone:* ${whatsapp}`,
                `*Veículo:* ${nomesPorte[porte]}`,
                `*Serviço:* ${infoServico.nome}`,
                `*Data:* ${dataSelecionadaObj.diaSemana} (${dataSelecionadaObj.dataFormatada})`,
                `*Horário:* ${horarioEnviado}`,
                `*Valor:* ${valorEstimado}`,
                ``,
                `Aguardo confirmação!`
            ].join('\n');

            const urlWhatsApp = `https://wa.me/${WHATSAPP_LOJA}?text=${encodeURIComponent(mensagem)}`;
            window.open(urlWhatsApp, '_blank', 'noopener,noreferrer');
        });
    }
});