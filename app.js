// Gerado diretamente a partir de src/data/blueprintData.ts (sem botões de download)
const BLUEPRINT_DATA = {
  "HARDWARE_INVENTORY": [
    {
      "label": "Modelo & Firmware Base",
      "value": "Roborock S50 · 3.5.8_002034",
      "note": "DustBuilder root ativo · Valetudo 2026.10.0 rodando em /mnt/data/valetudo"
    },
    {
      "label": "Sistema Embarcado",
      "value": "Linux 3.4.39 · armv7l",
      "note": "PID 1 é BusyBox init (/etc/inittab) — não usa Upstart nem systemd"
    },
    {
      "label": "Acesso de Desenvolvimento",
      "value": "10.0.0.16 (SSH Dropbear)",
      "note": "Chave ~/.ssh/id_rsa_roborock a partir do PC Debian 13"
    },
    {
      "label": "Processos Críticos Originais",
      "value": "rr_loader · WatchDoge · miio_client",
      "note": "WatchDoge reinicia o robô se rr_loader morrer sem heartbeat"
    },
    {
      "label": "Estado Físico do Hardware",
      "value": "LiDAR OK · Sem base · Bumper Erro 2",
      "note": "Amassado frontal trava micro-switch N.O. do bumper; sem base CDZ02RR"
    },
    {
      "label": "Host de Controle (PC)",
      "value": "Debian 13 · Python",
      "note": "Diretório ~/Área de trabalho/roborock_real/ (Cérebro + Simulador)"
    }
  ],
  "ARCHITECTURE_NODES": [
    {
      "id": "pc_brain",
      "title": "Cérebro no PC (Debian 13)",
      "layer": "PC Host",
      "summary": "Onde moram o SLAM próprio, mapa persistente em disco, planejamento de rota, interface web e simulador.",
      "roleNow": "Roda simulador local e scripts de diagnóstico via SSH/miio.",
      "roleTarget": "Recebe nuvem de pontos do LiDAR + odometria em tempo real e devolve velocidades (v, w) e comandos de sucção/escovas.",
      "keyPaths": [
        "~/Área de trabalho/roborock_real/",
        "app.py · robot_brain.py · map_manager.py"
      ],
      "riskWarning": "Nunca confiar no mapa sem validar se o robô confirmou movimento real (evita dessincronização quando o robô patina ou trava)."
    },
    {
      "id": "wifi_link",
      "title": "Link Wi-Fi (TCP / UDP)",
      "layer": "Rede Local",
      "summary": "Canal determinístico de baixa latência entre o PC e o daemon leve embarcado no S50.",
      "roleNow": "SSH (porta 22), Valetudo HTTP (80) e protocolo miio (UDP 54321).",
      "roleTarget": "Telemetria contínua via UDP (LiDAR + encoders + sensores a 10–20 Hz) e comandos com heartbeat obrigatório.",
      "keyPaths": [
        "IP 10.0.0.16",
        "Timeout de segurança <= 500 ms sem pacote do PC"
      ],
      "riskWarning": "Se o Wi-Fi falhar com os motores ligados, o daemon no S50 precisa zerar as rodas sozinho em menos de 500 ms."
    },
    {
      "id": "arm_soc",
      "title": "SoC ARM (Linux 3.4.39)",
      "layer": "SoC ARM",
      "summary": "Processador Linux onde hoje roda o rr_loader e onde entrará o seu daemon s50_bridge em C.",
      "roleNow": "Executa rr_loader, WatchDoge, miio_client e Valetudo.",
      "roleTarget": "Executa um binário estático mínimo (s50_bridge) que traduz seriais do STM32 e LiDAR direto para a rede e mantém o heartbeat.",
      "keyPaths": [
        "/opt/rockrobo/",
        "/etc/inittab",
        "/dev/ttyS*"
      ],
      "riskWarning": "Nunca apagar rr_loader ou WatchDoge antes de validar o protocolo de heartbeat e manter sempre SSH Dropbear isolado para recuperação."
    },
    {
      "id": "stm32_mcu",
      "title": "Microcontrolador STM32 (Tempo Real)",
      "layer": "Hardware Tempo Real",
      "summary": "Co-processador na placa-mãe que controla motores PWM, encoders, turbina, escovas, carga e sensores.",
      "roleNow": "Conversa apenas com rr_loader e WatchDoge por UART em alta velocidade.",
      "roleTarget": "Mantido intacto na placa! Nosso daemon Linux fala o protocolo serial binário dele diretamente.",
      "keyPaths": [
        "UART /dev/ttyS* (Linux <-> STM32)",
        "Watchdog de hardware interno"
      ],
      "riskWarning": "O STM32 espera pacotes periódicos de keepalive e aplica limites físicos de corrente/queda; se o Linux parar de responder, ele reinicia a placa."
    },
    {
      "id": "lds_lidar",
      "title": "Scanner LiDAR (LDS 360°)",
      "layer": "Hardware Tempo Real",
      "summary": "Sensor laser rotativo no topo do robô que mede distâncias em 360 graus (~5 Hz).",
      "roleNow": "Já validado como saudável (gera pixels reais em /dev/shm/GridMap).",
      "roleTarget": "Lido diretamente pelo daemon Linux via serial dedicada e transmitido ponto a ponto para o SLAM no Debian 13.",
      "keyPaths": [
        "UART dedicada /dev/ttyS*",
        "Motor PWM do rotor do laser"
      ],
      "riskWarning": "Confirmar se o rotor do LiDAR é alimentado por GPIO/PWM no Linux ou comando via STM32 antes de substituir o rr_loader."
    },
    {
      "id": "bumper_err2",
      "title": "Bumper & Sensores (Erro 2)",
      "layer": "Hardware Tempo Real",
      "summary": "Dois micro-switches normalmente abertos (N.O.) no para-choque + 4 sensores de queda (cliff).",
      "roleNow": "Impacto anterior causa travamento intermitente no switch, gerando Erro 2 permanente no firmware original.",
      "roleTarget": "No seu daemon, o estado do bumper vira apenas um bit de telemetria filtrável (pode alertar ou ser ignorado usando o LiDAR como barreira).",
      "keyPaths": [
        "Leitura de bits no frame de telemetria do STM32"
      ],
      "riskWarning": "Mesmo filtrando o Erro 2 em software, manter os sensores de queda (cliff) sempre ativos e revisar mecanicamente o switch depois."
    }
  ],
  "PROJECT_PHASES": [
    {
      "id": "fase-0",
      "number": "00",
      "priorityLevel": "Prioridade 1 · Base",
      "dependsOn": "Nenhuma (ponto de partida obrigatório)",
      "title": "Backup Total & Inventário de Portas",
      "chatName": "Chat 0 — Backup e Reconhecimento",
      "durationEstimate": "1 a 2 horas",
      "objective": "Copiar todos os binários originais do S50 para o Debian 13 e mapear exatamente quais portas /dev/ttyS*, pipes e GPIOs o rr_loader e o WatchDoge usam, sem alterar nenhum arquivo do robô.",
      "deliverables": [
        "Cópia completa de /opt/rockrobo/, /etc/inittab, /etc/init/ e bibliotecas /lib/ no Debian 13",
        "Lista confirmada de qual /dev/ttyS* pertence ao STM32 e qual pertence ao LiDAR",
        "Registro de processos, pipes (/tmp/*) e scripts de boot atuais em um relatório de texto"
      ],
      "commandsOrSteps": [
        "Criar pasta ~/roborock_re_backup/ no Debian 13 e baixar /opt/rockrobo via tar + ssh.",
        "Listar descritores abertos (/proc/<pid>/fd) de rr_loader e WatchDoge.",
        "Conferir configurações das portas seriais (stty -F /dev/ttyS* -a) sem parar nenhum processo.",
        "Verificar se o toolchain arm-linux-gnueabihf-gcc e o Ghidra rodam no Debian 13."
      ],
      "guardrails": [
        "Proibido deletar ou sobrescrever qualquer arquivo em /opt/rockrobo/ ou /sbin/.",
        "Não usar kill no rr_loader ou WatchDoge nesta fase (evita reboot forçado).",
        "Não iniciar a Fase 01 antes de validar 100% do backup e identificar as portas seriais."
      ],
      "doneCriteria": [
        "Backup completo salvo e legível no PC.",
        "Portas seriais do STM32 e do LiDAR identificadas com certeza.",
        "Fechamento da etapa auditado (Momento B: relatório oficial sem suposições)."
      ],
      "handoffPrompt": "Contexto do Projeto: Roborock S50 (firmware DustBuilder 3.5.8_002034, Linux 3.4.39 armv7l, BusyBox init, IP 10.0.0.16, chave ~/.ssh/id_rsa_roborock). PC host: Debian 13.\nDependência: Nenhuma (Etapa Base obrigatória — Prioridade 1).\nObjetivo EXCLUSIVO deste chat (Fase 0 — Backup e Reconhecimento):\n1. Fazer backup completo de /opt/rockrobo/, /etc/inittab e /lib/ do S50 para ~/roborock_re_backup/ no Debian 13.\n2. Mapear quais dispositivos (/dev/ttyS*, GPIOs, sockets) estão abertos por rr_loader e WatchDoge usando comandos somente-leitura.\n3. Preparar o ambiente de engenharia reversa no Debian 13 (cross-compiler ARM e Ghidra).\nProtocolo Obrigatório (Hierarquia + Scrum + Anti-Alucinação):\n- Responder em PT-BR. Não matar rr_loader/WatchDoge nem alterar arquivos do robô.\n- Entregar uma tarefa por vez, validar com saída real de terminal e corrigir qualquer erro antes de avançar.\n- Momento A (em toda alteração/script entregue): NÃO gerar documentação completa; anexar apenas o bloco resumido [MOD-XXX] | Arquivo(s) | O que foi criado/alterado/removido."
    },
    {
      "id": "fase-1",
      "number": "01",
      "priorityLevel": "Prioridade 2 · Base",
      "dependsOn": "Fase 00 (100% concluída e auditada)",
      "title": "Engenharia Reversa Serial (LD_PRELOAD + Ghidra)",
      "chatName": "Chat 1 — Decodificação do Protocolo",
      "durationEstimate": "3 a 6 dias",
      "objective": "Capturar e decodificar o protocolo binário entre Linux e STM32 (e confirmar o protocolo do LiDAR), identificando cabeçalho, checksum/CRC, heartbeat do watchdog, encoders, motores e bits do bumper.",
      "deliverables": [
        "Biblioteca hook_tty.so compilada para armv7l (LD_PRELOAD) gravando tráfego TX/RX com timestamp",
        "Tabela documentada de frames STM32: Keepalive, Telemetria (encoders, bateria, bumper, cliff) e Comando (motores, sucção, escovas)",
        "Validação da taxa de transmissão (baudrate) e protocolo do scanner LiDAR"
      ],
      "commandsOrSteps": [
        "Escrever interceptor simples em C para open(), ioctl(), read() e write() filtrando apenas /dev/ttyS*.",
        "Subir o rr_loader temporariamente em ambiente controlado ou analisar os binários no Ghidra para mapear as funções de checksum e parser.",
        "Gerar capturas separadas de 10 segundos: (A) parado, (B) girando roda esquerda na mão, (C) apertando o bumper, (D) comando de mover via controle.",
        "Comparar os diffs hexadecimais em Python no PC para isolar cada campo do pacote."
      ],
      "guardrails": [
        "Testar o hook.so primeiro em um binário de teste antes de acoplar em qualquer processo do sistema.",
        "Manter os logs de captura em /tmp (RAM) com limite de tamanho para não encher o armazenamento flash.",
        "Não avançar para o s50_bridge (Fase 02) até decodificar e validar heartbeat, encoders e comandos."
      ],
      "doneCriteria": [
        "Conseguir decodificar ao vivo no Python os ticks dos encoders, tensão da bateria e estado do bumper a partir da captura.",
        "Conhecer o pacote exato de heartbeat que mantém o STM32 ativo.",
        "Fechamento da etapa auditado (Momento B: código + .txt de [MOD-XXX] gerando tabela oficial do protocolo)."
      ],
      "handoffPrompt": "Contexto do Projeto: Roborock S50 (Linux 3.4.39 armv7l, IP 10.0.0.16).\nDependência concluída: Fase 00 — Backup de /opt/rockrobo/ em ~/roborock_re_backup/ e portas /dev/ttyS* mapeadas. (Anexe a documentação oficial da Fase 00 neste chat).\nObjetivo EXCLUSIVO deste chat (Fase 1 — Engenharia Reversa Serial):\n1. Criar e compilar no Debian 13 (para ARM antigo Linux 3.4.39) um shim LD_PRELOAD em C ou script de análise no Ghidra para capturar/decodificar os frames entre rr_loader/WatchDoge e STM32 + LiDAR.\n2. Documentar cada byte: header, tamanho, tipo de mensagem, CRC/checksum, heartbeat do watchdog, encoders, bateria, bumper (Erro 2), cliff e comandos de motor.\nProtocolo Obrigatório (Hierarquia + Scrum + Anti-Alucinação):\n- Responder em PT-BR. Código completo sem abreviações. Validar compatibilidade com glibc/uclibc do kernel 3.4.39 antes de rodar no S50.\n- Iterar incrementalmente (1 módulo/teste validado sem bugs antes do próximo).\n- Momento A (em toda resposta de código): NÃO gerar documentação completa; entregar bloco resumido [MOD-XXX] | Arquivo(s) | Descrição objetiva."
    },
    {
      "id": "fase-2",
      "number": "02",
      "priorityLevel": "Prioridade 3 · Núcleo",
      "dependsOn": "Fase 01 (100% concluída e auditada)",
      "title": "Daemon Bridge Embarcado (s50_bridge)",
      "chatName": "Chat 2 — Firmware Bridge no S50",
      "durationEstimate": "3 a 5 dias",
      "objective": "Construir um binário enxuto em C (compilado estaticamente para armv7l) para rodar no S50 no lugar do rr_loader, assumindo comunicação com STM32 + LiDAR e abrindo link UDP/TCP para o PC.",
      "deliverables": [
        "Código-fonte completo em C do daemon s50_bridge (sem dependências externas pesadas)",
        "Loop de controle determinístico: envia heartbeat do STM32, lê sensores/LiDAR e encaminha via rede",
        "Failsafe local: zera rodas e sucção se o PC parar de enviar keepalive por mais de 500 ms",
        "Filtro configurável para tratar o Erro 2 do bumper sem travar o robô permanentemente"
      ],
      "commandsOrSteps": [
        "Implementar abertura das seriais em modo raw (termios sem eco/conversão de quebra de linha).",
        "Implementar thread/loop não-bloqueante (poll/select) para UART STM32 + UART LiDAR + Socket UDP/TCP.",
        "Testar com o robô suspenso (rodas no ar!) para validar sentido de giro, encoders e freio de emergência.",
        "Validar autonomia sem reinício do watchdog por pelo menos 15 minutos contínuos."
      ],
      "guardrails": [
        "SEMPRE testar os primeiros comandos de motor com as rodas suspensas fora do chão.",
        "Nunca desativar sensores de queda (cliff) no failsafe local.",
        "Não rodar junto com rr_loader disputando a mesma porta serial.",
        "Não iniciar integração de SLAM/UI (Fase 03) até que heartbeat, motores e failsafe estejam 100% validados."
      ],
      "doneCriteria": [
        "Robô responde a comandos de velocidade do Debian 13 com as rodas no ar e freia automaticamente ao cortar a rede.",
        "Zero reboots inesperados do STM32/Watchdog por 15 minutos contínuos.",
        "Fechamento da etapa auditado (Momento B: código C completo + .txt de [MOD-XXX] gerando doc oficial do protocolo UDP/TCP)."
      ],
      "handoffPrompt": "Contexto do Projeto: Roborock S50 (Linux 3.4.39 armv7l, IP 10.0.0.16).\nDependência concluída: Fase 01 — Protocolo serial do STM32 e do LiDAR decodificados e auditados. (Anexe a documentação oficial da Fase 01 neste chat).\nObjetivo EXCLUSIVO deste chat (Fase 2 — Daemon Bridge Embarcado):\n1. Desenvolver em C (compilação estática arm-linux-gnueabihf) o daemon s50_bridge que substitui o rr_loader em tempo de execução.\n2. Gerenciar heartbeat do STM32, leitura contínua do LiDAR + encoders + bateria + sensores (permitindo filtrar trava permanente do Erro 2 do bumper) e controle de motores/rotores.\n3. Expor protocolo UDP/TCP simples para o PC Debian 13 com failsafe local de parada total se o link cair >500 ms.\nProtocolo Obrigatório (Hierarquia + Scrum + Anti-Alucinação):\n- Responder em PT-BR. Testar tudo manualmente com as rodas suspensas antes de alterar boot.\n- Implementar, testar e corrigir todos os bugs de cada função antes de adicionar a próxima.\n- Momento A (em toda resposta de código): NÃO gerar documentação completa; entregar apenas [MOD-XXX] | Arquivo(s) | Descrição objetiva."
    },
    {
      "id": "fase-3",
      "number": "03",
      "priorityLevel": "Prioridade 4 · Aplicação",
      "dependsOn": "Fase 02 (100% concluída e auditada)",
      "title": "Cérebro no PC (Python) & Simulador Sincronizado",
      "chatName": "Chat 3 — Cérebro Python e Simulador",
      "durationEstimate": "4 a 7 dias",
      "objective": "Integrar seu projeto Python no Debian 13 (app.py, robot_brain.py, map_manager.py, simulator_physics.py) para operar o robô real via s50_bridge e corrigir o modo SIMULATOR usando exatamente o mesmo protocolo de sensores.",
      "deliverables": [
        "Adapter de rede no Python falando diretamente com o s50_bridge (substituindo gambiarras via miio app_rc_move)",
        "SLAM / mapeamento persistente salvo em disco no PC (não depende mais da base CDZ02RR!)",
        "Modo SIMULATOR corrigido e 100% alinhado com os dados reais de LiDAR e encoders"
      ],
      "commandsOrSteps": [
        "Auditar e corrigir as funções que ainda falham no modo SIMULATOR em ~/Área de trabalho/roborock_real/.",
        "Criar uma interface única de hardware: tanto o Simulador quanto o S50 real entregam o mesmo formato de scan 360° e odometria.",
        "Implementar salvamento e carregamento do mapa do quarto direto no Debian 13.",
        "Validar navegação autônoma no simulador antes de colocar o S50 no chão."
      ],
      "guardrails": [
        "Todo algoritmo novo precisa passar no SIMULATOR antes de ir para o hardware real.",
        "Manter botão de parada de emergência visível na UI e atalho de teclado (Espaço).",
        "Não passar para o boot automático (Fase 04) antes de validar estabilidade ponta a ponta."
      ],
      "doneCriteria": [
        "Simulador e robô real respondem de forma consistente com o mesmo código de cérebro e mapeamento.",
        "Mapa salvo no PC e reutilizado entre sessões sem precisar de base física.",
        "Fechamento da etapa auditado (Momento B: código Python completo + .txt de [MOD-XXX])."
      ],
      "handoffPrompt": "Contexto do Projeto: S50 rodando s50_bridge enviando LiDAR + encoders + sensores por UDP/TCP para o Debian 13 em ~/Área de trabalho/roborock_real/.\nDependência concluída: Fase 02 — s50_bridge validado e auditado. (Anexe a documentação oficial do protocolo UDP/TCP da Fase 02 neste chat).\nObjetivo EXCLUSIVO deste chat (Fase 3 — Cérebro Python e Simulador):\n1. Corrigir bugs pendentes no modo SIMULATOR (robot_brain.py, map_manager.py, simulator_physics.py, app.py).\n2. Integrar o cliente UDP/TCP do s50_bridge na mesma interface usada pelo simulador.\n3. Implementar mapeamento e persistência de mapa diretamente no PC (sem depender da base CDZ02RR).\nProtocolo Obrigatório (Hierarquia + Scrum + Anti-Alucinação):\n- Responder em PT-BR. Usar blocos exatos de substituição ou arquivos completos validados.\n- Cada correção/módulo deve ser testado e ficar livre de bugs antes da próxima entrega.\n- Momento A (em toda resposta de código): NÃO gerar documentação completa; entregar apenas [MOD-XXX] | Arquivo(s) | Descrição objetiva."
    },
    {
      "id": "fase-4",
      "number": "04",
      "priorityLevel": "Prioridade 5 · Finalização",
      "dependsOn": "Fases 02 e 03 (100% concluídas e auditadas)",
      "title": "Boot Limpo & Recuperação Segura",
      "chatName": "Chat 4 — Produção e Fallback de Boot",
      "durationEstimate": "1 a 2 horas",
      "objective": "Configurar o BusyBox /etc/inittab para iniciar o s50_bridge automaticamente no lugar dos serviços antigos da Roborock, mantendo um modo de recuperação garantido caso algo dê errado.",
      "deliverables": [
        "Script de inicialização limpo em /mnt/data/start_s50_bridge.sh",
        "Mecanismo de fallback (ex.: arquivo flag ou espera inicial de 10s com SSH ativo antes de assumir controle)",
        "Procedimento testado para voltar ao sistema original / Valetudo se quiser"
      ],
      "commandsOrSteps": [
        "Garantir que dropbear (SSH) e Wi-Fi iniciem ANTES do seu daemon.",
        "Substituir a chamada automática de Valetudo/rr_loader somente após 3 ciclos de boot manual sem erro.",
        "Testar desligar e ligar o robô na bateria e confirmar conexão automática com o PC."
      ],
      "guardrails": [
        "Nunca remover o servidor SSH nem o script de rede do boot.",
        "Sempre manter uma cópia dos arquivos originais de inicialização (.bak) no /mnt/data/."
      ],
      "doneCriteria": [
        "Robô liga, conecta no Wi-Fi, inicia o s50_bridge e aparece pronto no painel do Debian 13 em menos de 30 segundos.",
        "Procedimento de rollback para o sistema original testado e documentado (Momento B)."
      ],
      "handoffPrompt": "Contexto do Projeto: Sistema do S50 usa BusyBox init (/etc/inittab + /etc/init/rcS).\nDependências concluídas: Fase 02 (s50_bridge) e Fase 03 (cérebro Python) 100% testadas, estáveis e auditadas. (Anexe as documentações oficiais finais).\nObjetivo EXCLUSIVO deste chat (Fase 4 — Boot Limpo e Recuperação):\n1. Configurar /etc/inittab e scripts em /mnt/data/ para iniciar Wi-Fi, SSH Dropbear e s50_bridge automaticamente sem depender de miio_client ou rr_loader.\n2. Criar mecanismo seguro de fallback para voltar ao firmware original/Valetudo caso necessário.\nProtocolo Obrigatório (Hierarquia + Scrum + Anti-Alucinação):\n- Responder em PT-BR. Sempre validar sintaxe de scripts sh antes de reiniciar o robô.\n- Momento A (em toda alteração): NÃO gerar documentação completa; entregar apenas [MOD-XXX] | Arquivo(s) | Descrição objetiva."
    }
  ],
  "STUDY_TRACK": [
    {
      "id": "study-linux-c",
      "topic": "1. Fundamentos de C (Ponteiros, Structs e Bytes)",
      "phaseRelation": "Fases 1 e 2",
      "level": "Iniciante",
      "whyNeeded": "Pacotes seriais do STM32 são sequências de bytes (uint8_t, uint16_t, bitmasks). Sem entender ponteiros e structs em C, fica difícil ler e montar frames binários.",
      "channelName": "Programe seu Futuro (Wagner Gaspar)",
      "channelUrl": "https://www.youtube.com/@programeseufuturo",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Programe+seu+Futuro+linguagem+C+ponteiros+struct",
      "searchLabel": "Aulas de C, Ponteiros e Structs (PT-BR)",
      "language": "PT-BR",
      "practiceTask": "Escreva um programinha em C no Debian 13 que empacota 2 inteiros em um array de bytes e calcula um checksum XOR."
    },
    {
      "id": "study-linux-sys",
      "topic": "2. Como Linux, Memória e Compilação Funcionam por Baixo",
      "phaseRelation": "Fases 0, 1 e 2",
      "level": "Iniciante",
      "whyNeeded": "Ajuda a entender cross-compile (compilar no PC x86_64 para rodar no ARM do robô), bibliotecas dinâmicas (.so) e chamadas de sistema.",
      "channelName": "Fábio Akita (Akitando)",
      "channelUrl": "https://www.youtube.com/@Akitando",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Akitando+C+ponteiros+memoria+linux",
      "searchLabel": "Fundamentos de C, Memória e Linux (PT-BR)",
      "language": "PT-BR",
      "practiceTask": "Compilar um \"Olá S50\" estático no Debian 13 com arm-linux-gnueabihf-gcc e rodar via SSH no robô."
    },
    {
      "id": "study-uart-termios",
      "topic": "3. Comunicação Serial UART no Linux (termios)",
      "phaseRelation": "Fases 1 e 2",
      "level": "Intermediário",
      "whyNeeded": "É a API exata do Linux (/dev/ttyS*) para abrir a porta do STM32 e do LiDAR em modo binário puro (raw mode) no baudrate certo.",
      "channelName": "Ben Eater (Eletrônica & Serial) · Tutoriais termios C",
      "channelUrl": "https://www.youtube.com/@BenEater",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Linux+serial+port+termios+C+programming+tutorial",
      "searchLabel": "UART e Serial termios em C",
      "language": "EN",
      "practiceTask": "Abrir uma porta serial virtual (socat) no Debian 13 em C, enviar 5 bytes e ler a resposta em hexadecimal."
    },
    {
      "id": "study-ld-preload",
      "topic": "4. Interceptando Chamadas no Linux (LD_PRELOAD)",
      "phaseRelation": "Fase 1",
      "level": "Intermediário",
      "whyNeeded": "Técnica usada para espionar o tráfego que o rr_loader troca com as seriais sem precisar modificar o binário original da Roborock.",
      "channelName": "Jacob Sorber · LiveOverflow",
      "channelUrl": "https://www.youtube.com/@JacobSorber",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=LD_PRELOAD+tutorial+C+Linux+Jacob+Sorber+LiveOverflow",
      "searchLabel": "Tutoriais práticos de LD_PRELOAD em C",
      "language": "EN",
      "practiceTask": "Criar um hook.so que intercepta a função write() de um comando simples como ls ou echo e imprime os bytes."
    },
    {
      "id": "study-ghidra",
      "topic": "5. Engenharia Reversa Básica com Ghidra",
      "phaseRelation": "Fase 1",
      "level": "Intermediário",
      "whyNeeded": "Se algum checksum ou comando raro do STM32 não aparecer fácil na captura, o Ghidra transforma o binário ARM em pseudo-C legível.",
      "channelName": "John Hammond · Low Level Learning",
      "channelUrl": "https://www.youtube.com/@LowLevelTV",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Ghidra+reverse+engineering+beginners+tutorial+John+Hammond",
      "searchLabel": "Ghidra para Iniciantes (Descompilador ARM/x86)",
      "language": "EN",
      "practiceTask": "Abrir um binário simples compilado por você no Ghidra e localizar a função main e uma string fixa."
    },
    {
      "id": "study-robovac-arch",
      "topic": "6. Pesquisa Específica de Roborock / Dustcloud",
      "phaseRelation": "Fases 0 e 1",
      "level": "Intermediário",
      "whyNeeded": "Canal do próprio criador da engenharia reversa dos aspiradores Xiaomi/Roborock explicando placa, UART, WatchDoge e arquitetura interna.",
      "channelName": "Dennis Giese (dontvacuum.me)",
      "channelUrl": "https://www.youtube.com/@dontvacuumme",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Dennis+Giese+Roborock+Xiaomi+vacuum+hacking",
      "searchLabel": "Palestras técnicas sobre firmware Roborock",
      "language": "EN",
      "practiceTask": "Assistir à arquitetura geral para reconhecer os nomes WatchDoge, STM32 e partições system_a/b."
    },
    {
      "id": "study-python-sockets",
      "topic": "7. Python Base e Redes com Sockets (TCP/UDP)",
      "phaseRelation": "Fase 3",
      "level": "Iniciante",
      "whyNeeded": "É como o seu cérebro em Python no Debian 13 vai conversar em tempo real (10–20 vezes por segundo) com o daemon do robô.",
      "channelName": "Curso em Vídeo · Bóson Treinamentos",
      "channelUrl": "https://www.youtube.com/@bosontreinamentos",
      "searchQueryUrl": "https://www.youtube.com/results?search_query=Boson+Treinamentos+Python+socket+TCP+UDP",
      "searchLabel": "Python Sockets TCP/UDP (PT-BR)",
      "language": "PT-BR",
      "practiceTask": "Fazer dois scripts Python locais trocarem coordenadas (x, y, ângulo) por UDP em localhost."
    }
  ],
  "GOVERNANCE_PILLARS": [
    {
      "number": "01",
      "title": "Hierarquia e Prioridade das Etapas",
      "dependencyNote": "Base obrigatória para todo o projeto",
      "summary": "Toda a arquitetura, planejamento e divisão de tarefas devem seguir ordem estritamente hierárquica de dependência.",
      "bullets": [
        "Comece sempre pelas funcionalidades essenciais e de base (ex.: comunicação serial, sensores, heartbeat, controle motor) e avance gradualmente até as secundárias ou complementares (ex.: UI, rotas avançadas, boot automático).",
        "Nenhuma etapa avançada pode ser iniciada antes que sua etapa de base esteja 100% concluída e validada.",
        "Cadeia oficial do S50: Fase 00 (Backup/Portas) → Fase 01 (Protocolo Serial) → Fase 02 (s50_bridge C) → Fase 03 (Cérebro Python + Simulador) → Fase 04 (Boot/Rollback)."
      ]
    },
    {
      "number": "02",
      "title": "Fluxo de Desenvolvimento Iterativo (Estilo Scrum)",
      "dependencyNote": "Depende diretamente da Regra 01",
      "summary": "O fluxo só funciona se a hierarquia de dependências for respeitada. Cada entrega é um incremento fechado e testado.",
      "bullets": [
        "Desenvolva de forma incremental: cada nova função, ajuste ou módulo deve ser implementado, testado no hardware/simulador e ter todos os seus bugs corrigidos antes de ser considerado concluído.",
        "Não avance para o próximo ajuste ou etapa enquanto a entrega atual não estiver 100% funcional e validada com saída real."
      ]
    },
    {
      "number": "03",
      "title": "Controle de Versão e Documentação Anti-Alucinação",
      "dependencyNote": "Protocolo obrigatório em 2 momentos",
      "summary": "Separa o registro rápido durante a codificação da auditoria e documentação final baseada estritamente no código real.",
      "bullets": [
        "Momento A (Durante a implementação): NÃO gere a documentação completa ao entregar código. Em toda alteração/correção, emita apenas um bloco resumido [MOD-XXX] com ID único, arquivo(s) afetado(s) e descrição objetiva para compilar no arquivo .txt externo.",
        "Momento B (Fechamento da etapa): Quando 100% funcional e sem bugs, anexe o código-fonte completo + o .txt de IDs [MOD-XXX] para executar (1) Auditoria de Código cruzando código vs IDs, (2) Refatoração e Limpeza, e (3) Documentação Oficial fiel ao código real (zero suposições ou placeholders)."
      ]
    }
  ],
  "MOD_LOG_TEMPLATE": "[MOD-001]\nArquivo(s): s50_bridge/src/uart.c\nDescrição: Criada abertura raw das seriais /dev/ttyS* via termios (baudrate configurável, sem eco e sem bloqueio).",
  "STAGE_CLOSE_AUDIT_PROMPT": "Fechamento de Etapa (Momento B — Auditoria e Documentação Oficial):\nEstou anexando o código-fonte completo desta etapa junto com o arquivo .txt contendo os registros [MOD-XXX].\nExecute obrigatoriamente nesta ordem (em PT-BR):\n1. Auditoria de Código: Cruze o código-fonte real com cada ID [MOD-XXX] do .txt para confirmar o que foi criado, modificado ou acidentalmente duplicado/esquecido.\n2. Refatoração e Limpeza: Aponte e corrija eventuais falhas, códigos mortos, duplicidades ou riscos de segurança antes de fechar a etapa.\n3. Geração da Documentação Oficial: Produza a documentação técnica final da etapa (para servir de dependência às próximas fases). Reflita ESTRITAMENTE o que existe no código real anexado — sem suposições, placeholders ou funcionalidades não implementadas.",
  "ANTI_VIBE_RULES": [
    {
      "title": "Um chat por fase, respeitando a hierarquia",
      "description": "Abra um chat novo por fase e cole o Prompt de Handoff + a documentação oficial da etapa anterior. Nunca misture fases ou antecipe módulos avançados sem a base validada."
    },
    {
      "title": "Hardware real manda na verdade",
      "description": "Nunca assuma que um pacote serial ou script funcionou só porque compilou. Sempre valide com saída real de terminal ou captura hexadecimal antes do próximo incremento."
    },
    {
      "title": "Rodas no ar antes de ir para o chão",
      "description": "Qualquer teste novo de controle de motor (Fase 2 e Fase 3) deve rodar com o robô apoiado com as rodas suspensas e o failsafe de perda de Wi-Fi validado."
    },
    {
      "title": "Preserve a saída de emergência (SSH + Backup)",
      "description": "Nunca remova o Dropbear SSH nem apague /opt/rockrobo/ da flash antes do sistema novo sobreviver a vários testes manuais e reboots controlados."
    }
  ],
  "HARDWARE_ACCESS_VERDICT": [
    {
      "interfaceName": "Porta Micro-USB na Placa-Mãe",
      "reality": "No S50 (Allwinner R16 / Ruby_S), a interface USB interna é ligada ao SoC Linux (para modo de emergência FEL / flash de recuperação), não ao STM32 e não dá shell direto mais prático que o SSH.",
      "worthOpening": "NÃO precisa abrir para editar ou enviar arquivos: seu SSH via Wi-Fi (10.0.0.16) já faz tudo muito mais rápido."
    },
    {
      "interfaceName": "Pinos SWD do STM32",
      "reality": "Chips STM32 de produção costumam ter proteção de leitura (RDP) ativada de fábrica. Mesmo se lesse o binário bruto, reescrever controle PID de ponte-H e carga Li-ion 4S traz risco real de queimar a placa.",
      "worthOpening": "NÃO vale regravar o STM32. Mantenha o firmware dele intacto e converse com ele via UART (/dev/ttyS*) pelo Linux."
    },
    {
      "interfaceName": "Pontos de Teste UART (TPA8 / TPA15 / TPA16)",
      "reality": "Console serial do Allwinner R16 (3.3 V lógico, 115200 8N1: TPA8 TX, TPA15 RX, TPA16 GND). Útil se o Wi-Fi/SSH falhar durante testes de boot.",
      "worthOpening": "SÓ abrir se algum dia travar o SSH/Wi-Fi ou se quiser ligar um analisador lógico nos pinos físicos."
    },
    {
      "interfaceName": "Bumper Frontal (Erro 2)",
      "reality": "Apenas ~8 parafusos pequenos na tira plástica frontal por baixo do robô prendem o para-choque — não precisa desmontar placa-mãe nem LiDAR para limpar/ajustar o micro-switch.",
      "worthOpening": "SIM! Vale abrir só por baixo para corrigir mecanicamente o amassado/switch do Erro 2."
    }
  ],
  "TEARDOWN_LAYERS": [
    {
      "id": "layer-0-bottom-bumper",
      "order": "Acesso Rápido",
      "side": "Por Baixo (Acesso Rápido)",
      "title": "Tira Retentora do Bumper Frontal (Resolver Erro 2)",
      "whenNeeded": "Sempre que precisar limpar, destravar a mola ou inspecionar os micro-switches do bumper sem mexer na placa-mãe.",
      "trayLabel": "Bandeja A · Parafusos da borda frontal inferior",
      "fastenersNote": "Cerca de 8 parafusos Phillips pequenos e iguais ao longo da borda curva frontal por baixo.",
      "steps": [
        "Desligue o robô completamente e apoie de cabeça para baixo sobre um pano macio para não riscar a torre do LiDAR.",
        "Solte os parafusos pequenos ao longo da tira plástica curva logo atrás do bumper frontal (não precisa soltar a tampa grande inteira do fundo).",
        "Levante a tira retentora plástica e puxe o bumper levemente para frente com cuidado para não esticar os chicotes dos sensores.",
        "Inspecione as duas hastes plásticas e os dois micro-switches N.O., removendo sujeira ou ajustando a peça amassada."
      ],
      "caution": "Observe o encaixe das molas metálicas e guias antes de puxar o bumper inteiro; tire foto antes de soltar qualquer chicote."
    },
    {
      "id": "layer-1-top-consumables",
      "order": "Camada 01",
      "side": "De Cima para Baixo (Camada 1)",
      "title": "Reservatório, Tampa Superior e Moldura do LiDAR",
      "whenNeeded": "Início obrigatório caso precise chegar até a placa-mãe (UART TPA8/15/16, FEL ou troca de placa).",
      "trayLabel": "Bandeja 1 · Tampa superior & dobradiças",
      "fastenersNote": "Parafusos de tamanho pequeno/médio da tampa articulada superior (tampas plásticas são encaixadas por travas).",
      "steps": [
        "Retire o reservatório de pó (dustbin) e desligue o robô.",
        "Solte a tampa superior articulada (desencaixe/parafusos da dobradiça na traseira da tampa).",
        "Com uma espátula plástica, levante com cuidado a tampa/acabamento ao redor da torre do LiDAR e dos botões superiores.",
        "Por baixo (se for desmontagem completa), retire também escova principal, escova lateral e bateria antes de mexer nos conectores internos."
      ],
      "caution": "Nunca faça alavanca metálica direto na carcaça plástica ou no cabo flat dos botões superiores."
    },
    {
      "id": "layer-2-lidar-tower",
      "order": "Camada 02",
      "side": "De Cima para Baixo (Camada 2)",
      "title": "Módulo do LiDAR (Torre LDS 360°)",
      "whenNeeded": "Necessário remover para liberar a carcaça superior e acessar o compartimento da placa-mãe.",
      "trayLabel": "Bandeja 2 · Torre LiDAR + tampinhas de borracha",
      "fastenersNote": "Parafusos escondidos sob pequenas tampinhas de borracha + parafusos que fixam o módulo LDS no chassi.",
      "steps": [
        "Use uma pinça ou ponta fina para remover as tampinhas de borracha que cobrem os parafusos da torre do LiDAR (guarde junto na Bandeja 2).",
        "Desaperte os parafusos de fixação da unidade LDS (têm comprimento específico — fotografe antes de tirar).",
        "Levante o módulo LDS devagar e desconecte o conector do chicote com cuidado, sem puxar pelos fios."
      ],
      "caution": "Não toque na lente do laser nem force o motor rotativo/correia do LDS; guarde o módulo em local livre de poeira."
    },
    {
      "id": "layer-3-upper-shell",
      "order": "Camada 03",
      "side": "De Cima para Baixo (Camada 3)",
      "title": "Carcaça Superior e Moldura Interna Protetora",
      "whenNeeded": "Libera acesso total ao compartimento central onde fica a placa-mãe Ruby_S.",
      "trayLabel": "Bandeja 3 · Perímetro da carcaça superior",
      "fastenersNote": "Parafusos distribuídos ao redor do perímetro superior e da grade/moldura interna (comprimentos variam entre bordas e centro).",
      "steps": [
        "Retire todos os parafusos do perímetro da carcaça superior (use papelão desenhado com a silhueta do robô para fincar cada parafuso na mesma posição).",
        "Levante a carcaça superior apenas alguns centímetros primeiro e desconecte eventuais cabos flats de LEDs/botões.",
        "Solte os parafusos da moldura/capa plástica interna que protege a placa-mãe."
      ],
      "caution": "Como os parafusos desta camada têm comprimentos diferentes, nunca misture num potinho só — desenhe um gabarito simples em papelão."
    },
    {
      "id": "layer-4-motherboard",
      "order": "Camada 04",
      "side": "De Cima para Baixo (Camada 4)",
      "title": "Placa-Mãe (Ruby_S: Allwinner R16 + STM32)",
      "whenNeeded": "Apenas para acesso físico aos pontos UART (TPA8/15/16), modo FEL USB ou manutenção elétrica.",
      "trayLabel": "Bandeja 4 · Parafusos da placa-mãe (rosca fina)",
      "fastenersNote": "Parafusos pequenos da PCB (geralmente com arruela/cabeça larga para PCB).",
      "steps": [
        "PRIMEIRO desconecte o conector da bateria para zerar qualquer risco de curto-circuito na placa.",
        "Fotografe a placa antes de desligar os chicotes identificados por posição: rodas esquerda/direita, turbina, escovas, cliff/wall sensors e LiDAR.",
        "Para acesso UART sem tirar a placa do lugar, localize os pads TPA8 (TX), TPA15 (RX) e TPA16 (GND) próximos ao SoC Allwinner.",
        "Só retire os parafusos da PCB se precisar virar a placa ou remover completamente do chassi."
      ],
      "caution": "Na remontagem, pressione os fios completamente dentro das canaletas laterais antes de fechar a carcaça e nunca aperte demais parafusos em plástico."
    }
  ]
};

(function () {
  'use strict';

  const STORAGE_CRITERIA_KEY = 'roborock_s50_done_criteria_v1';
  const STORAGE_STUDY_KEY = 'roborock_s50_study_done_v1';

  const state = {
    selectedArchId: 'arm_soc',
    selectedLayerId: 'layer-0-bottom-bumper',
    phaseFilter: 'all',
    langFilter: 'all',
    completedCriteria: readStorage(STORAGE_CRITERIA_KEY),
    completedStudy: readStorage(STORAGE_STUDY_KEY),
    copiedTimer: null
  };

  function readStorage(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (_err) {
      return {};
    }
  }

  function writeStorage(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (_err) {
      // Ignore storage errors (e.g. private browsing)
    }
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'className') node.className = attrs[k];
        else if (k === 'textContent') node.textContent = attrs[k];
        else if (k.indexOf('on') === 0 && typeof attrs[k] === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    if (Array.isArray(children)) {
      children.forEach(function (child) {
        if (child === null || child === undefined || child === false) return;
        node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
      });
    }
    return node;
  }

  function clear(container) {
    while (container.firstChild) container.removeChild(container.firstChild);
  }

  function copyText(text, button, defaultLabel) {
    function markCopied() {
      const prev = button.dataset.origLabel || defaultLabel;
      button.dataset.origLabel = prev;
      button.textContent = 'Copiado!';
      window.setTimeout(function () {
        button.textContent = prev;
      }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(fallback);
    } else {
      fallback();
    }

    function fallback() {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        markCopied();
      } catch (_err) {
        // Silent fallback
      }
      document.body.removeChild(ta);
    }
  }

  function updateChecklistCounter() {
    const totalCriteria = BLUEPRINT_DATA.PROJECT_PHASES.reduce(function (acc, p) {
      return acc + p.doneCriteria.length;
    }, 0);
    const doneCriteria = Object.keys(state.completedCriteria).filter(function (k) {
      return Boolean(state.completedCriteria[k]);
    }).length;
    const doneStudy = Object.keys(state.completedStudy).filter(function (k) {
      return Boolean(state.completedStudy[k]);
    }).length;

    const counter = document.getElementById('checklist-counter');
    if (counter) {
      counter.textContent =
        'Checklist: ' +
        doneCriteria +
        '/' +
        totalCriteria +
        ' marcos · ' +
        doneStudy +
        '/' +
        BLUEPRINT_DATA.STUDY_TRACK.length +
        ' práticas';
    }

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      if (doneCriteria > 0 || doneStudy > 0) {
        resetBtn.classList.remove('hidden');
      } else {
        resetBtn.classList.add('hidden');
      }
    }
  }

  function renderInventory() {
    const grid = document.getElementById('inventory-grid');
    if (!grid) return;
    clear(grid);
    BLUEPRINT_DATA.HARDWARE_INVENTORY.forEach(function (item) {
      grid.appendChild(
        el('div', { className: 'card' }, [
          el('div', { className: 'inv-label', textContent: item.label }),
          el('div', { className: 'inv-value', textContent: item.value }),
          el('p', { className: 'inv-note', textContent: item.note })
        ])
      );
    });
  }

  function renderArchitecture() {
    const svgNodes = document.querySelectorAll('[data-arch-id]');
    svgNodes.forEach(function (g) {
      if (g.getAttribute('data-arch-id') === state.selectedArchId) {
        g.classList.add('active');
      } else {
        g.classList.remove('active');
      }
    });

    const chips = document.getElementById('arch-chips');
    if (chips) {
      clear(chips);
      BLUEPRINT_DATA.ARCHITECTURE_NODES.forEach(function (node) {
        chips.appendChild(
          el('button', {
            type: 'button',
            className: 'btn-chip' + (node.id === state.selectedArchId ? ' active' : ''),
            textContent: node.title,
            onClick: function () {
              state.selectedArchId = node.id;
              renderArchitecture();
            }
          })
        );
      });
    }

    const inspector = document.getElementById('arch-inspector');
    if (inspector) {
      clear(inspector);
      const selected =
        BLUEPRINT_DATA.ARCHITECTURE_NODES.find(function (n) {
          return n.id === state.selectedArchId;
        }) || BLUEPRINT_DATA.ARCHITECTURE_NODES[0];

      const pathItems = selected.keyPaths.map(function (p) {
        return el('li', { textContent: p });
      });

      inspector.appendChild(
        el('div', { className: 'inspector-body' }, [
          el('div', { className: 'meta-row' }, [
            el('span', { textContent: selected.layer }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: 'Inspeção de Componente' })
          ]),
          el('div', null, [
            el('h3', { className: 'inspector-title', textContent: selected.title }),
            el('p', { className: 'inspector-summary', textContent: selected.summary })
          ]),
          el('div', { className: 'inspector-section' }, [
            el('div', null, [
              el('div', { className: 'field-label', textContent: 'Como funciona hoje' }),
              el('p', { className: 'field-text', textContent: selected.roleNow })
            ]),
            el('div', null, [
              el('div', {
                className: 'field-label field-label-sky',
                textContent: 'Papel na arquitetura nova'
              }),
              el('p', { className: 'field-text', textContent: selected.roleTarget })
            ]),
            el('div', null, [
              el('div', { className: 'field-label', textContent: 'Caminhos e parâmetros' }),
              el('ul', { className: 'path-list' }, pathItems)
            ])
          ])
        ])
      );

      inspector.appendChild(
        el('div', { className: 'card-warn' }, [
          el('div', { className: 'warn-title', textContent: 'Ponto de atenção' }),
          el('p', { className: 'warn-text', textContent: selected.riskWarning })
        ])
      );
    }
  }

  function renderPhaseFilters() {
    const container = document.getElementById('phase-filters');
    if (!container) return;
    clear(container);

    container.appendChild(
      el('button', {
        type: 'button',
        className: 'seg-btn' + (state.phaseFilter === 'all' ? ' active' : ''),
        textContent: 'Todas',
        onClick: function () {
          state.phaseFilter = 'all';
          renderPhaseFilters();
          renderPhases();
        }
      })
    );

    BLUEPRINT_DATA.PROJECT_PHASES.forEach(function (phase) {
      container.appendChild(
        el('button', {
          type: 'button',
          className: 'seg-btn tabular' + (state.phaseFilter === phase.id ? ' active' : ''),
          textContent: 'Fase ' + phase.number,
          onClick: function () {
            state.phaseFilter = phase.id;
            renderPhaseFilters();
            renderPhases();
          }
        })
      );
    });
  }

  function renderPhases() {
    const list = document.getElementById('phases-list');
    if (!list) return;
    clear(list);

    BLUEPRINT_DATA.PROJECT_PHASES.forEach(function (phase) {
      if (state.phaseFilter !== 'all' && state.phaseFilter !== phase.id) return;

      const copyBtn = el('button', {
        type: 'button',
        className: 'btn-copy',
        textContent: 'Copiar Prompt do Chat'
      });
      copyBtn.addEventListener('click', function () {
        copyText(phase.handoffPrompt, copyBtn, 'Copiar Prompt do Chat');
      });

      const criteriaNodes = phase.doneCriteria.map(function (criterion, idx) {
        const key = phase.id + '-' + idx;
        const checked = Boolean(state.completedCriteria[key]);
        const span = el('span', {
          className: checked ? 'done' : '',
          textContent: criterion
        });
        const checkbox = el('input', { type: 'checkbox' });
        checkbox.checked = checked;
        checkbox.addEventListener('change', function () {
          state.completedCriteria[key] = checkbox.checked;
          writeStorage(STORAGE_CRITERIA_KEY, state.completedCriteria);
          span.className = checkbox.checked ? 'done' : '';
          updateChecklistCounter();
        });
        return el('label', { className: 'check-item' }, [checkbox, span]);
      });

      list.appendChild(
        el('article', { className: 'card card-lg phase-card' }, [
          el('div', { className: 'phase-top' }, [
            el('div', { className: 'phase-head-info' }, [
              el('div', { className: 'meta-row' }, [
                el('span', { className: 'phase-num', textContent: 'Fase ' + phase.number }),
                el('span', { 'aria-hidden': 'true', textContent: '·' }),
                el('span', { textContent: phase.priorityLevel }),
                el('span', { 'aria-hidden': 'true', textContent: '·' }),
                el('span', { textContent: phase.chatName }),
                el('span', { 'aria-hidden': 'true', textContent: '·' }),
                el('span', { textContent: 'Estimativa: ' + phase.durationEstimate })
              ]),
              el('h3', { className: 'phase-title', textContent: phase.title }),
              el('div', { className: 'phase-depends' }, [
                el('strong', { textContent: 'Depende de: ' }),
                phase.dependsOn
              ]),
              el('p', { className: 'phase-objective', textContent: phase.objective })
            ]),
            copyBtn
          ]),
          el('div', { className: 'grid-2' }, [
            el('div', null, [
              el('h4', { className: 'field-label', textContent: 'O que você vai gerar' }),
              el(
                'ul',
                { className: 'bullet-list' },
                phase.deliverables.map(function (d) {
                  return el('li', { textContent: d });
                })
              )
            ]),
            el('div', null, [
              el('h4', { className: 'field-label', textContent: 'Passo a passo técnico' }),
              el(
                'ol',
                { className: 'step-list' },
                phase.commandsOrSteps.map(function (s) {
                  return el('li', { textContent: s });
                })
              )
            ])
          ]),
          el('div', { className: 'grid-2 phase-divider' }, [
            el('div', null, [
              el('h4', {
                className: 'field-label field-label-amber',
                textContent: 'Travas de segurança da fase'
              }),
              el(
                'ul',
                { className: 'warn-list' },
                phase.guardrails.map(function (g) {
                  return el('li', { textContent: g });
                })
              )
            ]),
            el('div', null, [
              el('h4', {
                className: 'field-label field-label-emerald',
                textContent: 'Critério para fechar esta fase'
              }),
              el('div', { className: 'criteria-box' }, criteriaNodes)
            ])
          ]),
          el('div', { className: 'phase-divider' }, [
            el('div', {
              className: 'field-label',
              textContent: 'Prompt pronto para colar ao abrir o ' + phase.chatName
            }),
            el('pre', { className: 'prompt-pre', textContent: phase.handoffPrompt })
          ])
        ])
      );
    });
  }

  function renderLangFilters() {
    const container = document.getElementById('lang-filters');
    if (!container) return;
    clear(container);

    ['all', 'PT-BR', 'EN'].forEach(function (lang) {
      container.appendChild(
        el('button', {
          type: 'button',
          className: 'seg-btn' + (state.langFilter === lang ? ' active' : ''),
          textContent: lang === 'all' ? 'Todos' : lang,
          onClick: function () {
            state.langFilter = lang;
            renderLangFilters();
            renderStudyTrack();
          }
        })
      );
    });
  }

  function renderStudyTrack() {
    const grid = document.getElementById('study-grid');
    if (!grid) return;
    clear(grid);

    BLUEPRINT_DATA.STUDY_TRACK.forEach(function (item) {
      if (state.langFilter !== 'all' && state.langFilter !== item.language) return;

      const isDone = Boolean(state.completedStudy[item.id]);
      const taskText = el('span', {
        className: isDone ? 'done' : '',
        textContent: item.practiceTask
      });
      const checkbox = el('input', { type: 'checkbox' });
      checkbox.checked = isDone;
      checkbox.addEventListener('change', function () {
        state.completedStudy[item.id] = checkbox.checked;
        writeStorage(STORAGE_STUDY_KEY, state.completedStudy);
        taskText.className = checkbox.checked ? 'done' : '';
        updateChecklistCounter();
      });

      grid.appendChild(
        el('div', { className: 'card study-card' }, [
          el('div', { className: 'subsection-stack', style: 'gap: 0.65rem' }, [
            el('div', { className: 'meta-row' }, [
              el('span', { textContent: item.language }),
              el('span', { 'aria-hidden': 'true', textContent: '·' }),
              el('span', { textContent: item.level }),
              el('span', { 'aria-hidden': 'true', textContent: '·' }),
              el('span', { textContent: 'Usado em ' + item.phaseRelation })
            ]),
            el('h3', { className: 'study-title', textContent: item.topic }),
            el('p', { className: 'study-body', textContent: item.whyNeeded }),
            el('div', { className: 'study-task' }, [
              el('label', { className: 'check-item' }, [
                checkbox,
                el('span', null, [el('strong', { textContent: 'Mini-prática: ' }), taskText])
              ])
            ])
          ]),
          el('div', { className: 'study-footer' }, [
            el('a', {
              href: item.channelUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'link-sky',
              textContent: 'Canal: ' + item.channelName + ' ↗'
            }),
            el('a', {
              href: item.searchQueryUrl,
              target: '_blank',
              rel: 'noopener noreferrer',
              className: 'btn-search',
              textContent: item.searchLabel + ' ↗'
            })
          ])
        ])
      );
    });
  }

  function renderGovernance() {
    const chain = document.getElementById('dependency-chain');
    if (chain) {
      clear(chain);
      BLUEPRINT_DATA.PROJECT_PHASES.forEach(function (phase) {
        chain.appendChild(
          el('div', { className: 'chain-item' }, [
            el('div', { className: 'chain-num', textContent: 'Fase ' + phase.number }),
            el('div', { className: 'chain-title', textContent: phase.title }),
            el('div', { className: 'chain-prio', textContent: phase.priorityLevel })
          ])
        );
      });
    }

    const pillars = document.getElementById('governance-pillars');
    if (pillars) {
      clear(pillars);
      BLUEPRINT_DATA.GOVERNANCE_PILLARS.forEach(function (pillar) {
        pillars.appendChild(
          el('div', { className: 'card subsection-stack', style: 'gap: 0.65rem' }, [
            el('div', { className: 'meta-row' }, [
              el('span', { className: 'phase-num', textContent: 'Regra ' + pillar.number }),
              el('span', { 'aria-hidden': 'true', textContent: '·' }),
              el('span', { textContent: pillar.dependencyNote })
            ]),
            el('h3', { className: 'pillar-title', textContent: pillar.title }),
            el('p', { className: 'study-body', textContent: pillar.summary }),
            el(
              'ul',
              { className: 'bullet-list' },
              pillar.bullets.map(function (b) {
                return el('li', { textContent: b });
              })
            )
          ])
        );
      });
    }

    const modPre = document.getElementById('mod-template-pre');
    if (modPre) modPre.textContent = BLUEPRINT_DATA.MOD_LOG_TEMPLATE;

    const auditPre = document.getElementById('audit-prompt-pre');
    if (auditPre) auditPre.textContent = BLUEPRINT_DATA.STAGE_CLOSE_AUDIT_PROMPT;

    const modBtn = document.getElementById('btn-copy-mod-template');
    if (modBtn) {
      modBtn.addEventListener('click', function () {
        copyText(BLUEPRINT_DATA.MOD_LOG_TEMPLATE, modBtn, 'Copiar modelo');
      });
    }

    const auditBtn = document.getElementById('btn-copy-audit-prompt');
    if (auditBtn) {
      auditBtn.addEventListener('click', function () {
        copyText(BLUEPRINT_DATA.STAGE_CLOSE_AUDIT_PROMPT, auditBtn, 'Copiar prompt');
      });
    }

    const safety = document.getElementById('safety-rules-grid');
    if (safety) {
      clear(safety);
      BLUEPRINT_DATA.ANTI_VIBE_RULES.forEach(function (rule, idx) {
        safety.appendChild(
          el('div', { className: 'card' }, [
            el('div', { className: 'safety-num', textContent: 'Segurança 0' + (idx + 1) }),
            el('h4', { className: 'safety-title', textContent: rule.title }),
            el('p', { className: 'safety-desc', textContent: rule.description })
          ])
        );
      });
    }
  }

  function renderVerdict() {
    const grid = document.getElementById('verdict-grid');
    if (!grid) return;
    clear(grid);
    BLUEPRINT_DATA.HARDWARE_ACCESS_VERDICT.forEach(function (item) {
      grid.appendChild(
        el('div', { className: 'card verdict-card' }, [
          el('h3', { className: 'verdict-title', textContent: item.interfaceName }),
          el('p', { className: 'verdict-text', textContent: item.reality }),
          el('p', { className: 'card-sky-note', textContent: item.worthOpening })
        ])
      );
    });
  }

  function renderTeardown() {
    const svgNodes = document.querySelectorAll('[data-layer-id]');
    svgNodes.forEach(function (g) {
      if (g.getAttribute('data-layer-id') === state.selectedLayerId) {
        g.classList.add('active');
      } else {
        g.classList.remove('active');
      }
    });

    const chips = document.getElementById('layer-chips');
    if (chips) {
      clear(chips);
      BLUEPRINT_DATA.TEARDOWN_LAYERS.forEach(function (layer) {
        chips.appendChild(
          el('button', {
            type: 'button',
            className: 'btn-chip' + (layer.id === state.selectedLayerId ? ' active' : ''),
            textContent: layer.order,
            onClick: function () {
              state.selectedLayerId = layer.id;
              renderTeardown();
            }
          })
        );
      });
    }

    const inspector = document.getElementById('layer-inspector');
    if (inspector) {
      clear(inspector);
      const active =
        BLUEPRINT_DATA.TEARDOWN_LAYERS.find(function (l) {
          return l.id === state.selectedLayerId;
        }) || BLUEPRINT_DATA.TEARDOWN_LAYERS[0];

      inspector.appendChild(
        el('div', { className: 'inspector-body' }, [
          el('div', { className: 'meta-row' }, [
            el('span', { className: 'phase-num', textContent: active.order }),
            el('span', { 'aria-hidden': 'true', textContent: '·' }),
            el('span', { textContent: active.side })
          ]),
          el('div', null, [
            el('h3', { className: 'phase-title', textContent: active.title }),
            el('p', { className: 'inspector-summary', textContent: active.whenNeeded })
          ]),
          el('div', { className: 'card-muted' }, [
            el('div', { className: 'field-label', textContent: active.trayLabel }),
            el('p', { className: 'verdict-text', style: 'margin-top: 0.25rem', textContent: active.fastenersNote })
          ]),
          el('div', null, [
            el('h4', { className: 'field-label', textContent: 'Sequência segura' }),
            el(
              'ol',
              { className: 'step-list' },
              active.steps.map(function (s) {
                return el('li', { textContent: s });
              })
            )
          ])
        ])
      );

      inspector.appendChild(
        el('div', { className: 'card-warn' }, [
          el('div', {
            className: 'warn-title',
            textContent: 'Cuidado para não quebrar ou misturar'
          }),
          el('p', { className: 'warn-text', textContent: active.caution })
        ])
      );
    }
  }

  function bindSvgEvents() {
    document.querySelectorAll('[data-arch-id]').forEach(function (g) {
      g.addEventListener('click', function () {
        state.selectedArchId = g.getAttribute('data-arch-id');
        renderArchitecture();
      });
    });

    document.querySelectorAll('[data-layer-id]').forEach(function (g) {
      g.addEventListener('click', function () {
        state.selectedLayerId = g.getAttribute('data-layer-id');
        renderTeardown();
      });
    });

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        state.completedCriteria = {};
        state.completedStudy = {};
        writeStorage(STORAGE_CRITERIA_KEY, {});
        writeStorage(STORAGE_STUDY_KEY, {});
        renderPhases();
        renderStudyTrack();
        updateChecklistCounter();
      });
    }
  }

  function init() {
    renderInventory();
    renderArchitecture();
    renderPhaseFilters();
    renderPhases();
    renderLangFilters();
    renderStudyTrack();
    renderGovernance();
    renderVerdict();
    renderTeardown();
    bindSvgEvents();
    updateChecklistCounter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
