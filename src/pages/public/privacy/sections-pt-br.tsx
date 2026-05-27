export const PrivacySectionsPtBr = () => (
  <>
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">1. Introdução</h2>
      <p>
        EzTrip (operado por EzTripLabs) é uma plataforma de planejamento de viagens que ajuda grupos a organizar
        viagens, gerenciar despesas, coordenar eventos e colaborar por meio de listas de bagagem compartilhadas. Esta
        Política de Privacidade explica como coletamos, usamos, armazenamos e protegemos suas informações pessoais
        quando você utiliza nosso serviço.
      </p>
      <p>
        Ao criar uma conta ou usar o EzTrip, você concorda com as práticas descritas nesta política. Se você não
        concorda, por favor não utilize o serviço.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">2. Controlador de Dados</h2>
      <p>
        EzTripLabs é o controlador de dados para suas informações pessoais. Se você tiver alguma dúvida ou preocupação
        sobre esta política ou seus dados, entre em contato conosco pelo e-mail{' '}
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
        .
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">3. Informações que Coletamos</h2>

      <h3 className="font-medium">3.1 Informações da Conta</h3>
      <p>Ao criar uma conta, coletamos:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Seu nome (exibido aos participantes da viagem)</li>
        <li>Endereço de e-mail (usado para login, notificações e recuperação de conta)</li>
        <li>Uma senha criptografada com hash seguro (se você se registrar com e-mail e senha)</li>
        <li>Uma imagem de avatar opcional (enviada ou importada do Google)</li>
        <li>Seu idioma preferido (Português ou Inglês)</li>
        <li>Uma cor de avatar (usada como alternativa quando nenhuma imagem é fornecida)</li>
      </ul>

      <h3 className="font-medium">3.2 Informações da Conta Google</h3>
      <p>
        Se você escolher fazer login com o Google, utilizamos Google OAuth 2.0 com PKCE (Proof Key for Code Exchange).
        Solicitamos apenas os seguintes escopos:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>openid</strong> — Necessário para autenticação OpenID Connect, permitindo verificar sua identidade
          através do Google
        </li>
        <li>
          <strong>email</strong> — Usado para recuperar seu endereço de e-mail para criação de conta e identificação
        </li>
        <li>
          <strong>profile</strong> — Usado para recuperar seu nome e foto de perfil, exibidos aos participantes da
          viagem e usados como avatar da sua conta
        </li>
      </ul>
      <p>
        Nós <strong>não</strong> solicitamos ou acessamos nenhum outro serviço do Google. Especificamente, não acessamos
        seu Gmail, Google Drive, Google Calendar, YouTube, Google Fotos, Google Contatos ou qualquer outra API do
        Google. Não armazenamos seus tokens de acesso ou refresh do Google — apenas as informações que você nos autoriza
        a receber (nome, e-mail e foto de perfil) são armazenadas em nosso banco de dados.
      </p>
      <p>
        Você pode revisar e revogar o acesso do EzTrip à sua conta do Google a qualquer momento visitando{' '}
        <a
          href="https://myaccount.google.com/permissions"
          target="_blank"
          rel="noopener noreferrer"
          className="underline text-foreground"
        >
          https://myaccount.google.com/permissions
        </a>
        .
      </p>

      <h3 className="font-medium">3.3 Informações de Viagem</h3>
      <p>Ao criar ou participar de uma viagem, coletamos e armazenamos:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Nome da viagem, destino, datas de início e fim</li>
        <li>Lista de participantes com funções (proprietário, administrador, membro)</li>
        <li>Despesas (título, valor, categoria, moeda, pagador e divisão entre participantes)</li>
        <li>Eventos (nome, data, horário, local, descrição, links externos opcionais)</li>
        <li>Itens da lista de bagagem (nome, quantidade e membros designados)</li>
        <li>Notificações e comentários relacionados à viagem</li>
      </ul>

      <h3 className="font-medium">3.4 Comunicações</h3>
      <p>Enviamos e-mails transacionais relacionados à sua conta e viagens, incluindo:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Verificação de e-mail (necessária para ativar sua conta)</li>
        <li>Redefinição de senha (quando solicitado)</li>
        <li>Notificações de convite para viagem</li>
        <li>Outras notificações relacionadas à conta</li>
      </ul>
      <p>
        Não enviamos e-mails de marketing ou promocionais. Você pode gerenciar suas preferências de notificação
        diretamente no aplicativo.
      </p>

      <h3 className="font-medium">3.5 Informações Técnicas</h3>
      <p>Ao acessar o EzTrip, nossos servidores registram automaticamente informações técnicas, incluindo:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Endereço de IP</li>
        <li>Tipo e versão do navegador</li>
        <li>Sistema operacional</li>
        <li>Páginas visitadas e horários de acesso</li>
        <li>Caminhos de requisições HTTP, códigos de status e tempos de resposta</li>
      </ul>
      <p>
        Estas informações são usadas para operação do serviço, monitoramento de segurança e otimização de desempenho.
      </p>

      <h3 className="font-medium">3.6 Cookies e Armazenamento Local</h3>
      <p>Utilizamos os seguintes mecanismos de armazenamento:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Cookie de Refresh Token:</strong> Um cookie HTTP-only chamado <code>refreshToken</code> é definido
          quando você faz login para manter sua sessão. Ele é Secure (em produção) e restrito a SameSite. Este cookie é
          removido automaticamente após 7 dias ou quando você sai da conta.
        </li>
        <li>
          <strong>Armazenamento Local:</strong> Uma flag simples (<code>eztrip:logged-in</code>) é armazenada no
          armazenamento local do seu navegador para lembrar se você estava autenticado anteriormente. Nenhum outro dado
          é armazenado no armazenamento local.
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">4. Como Usamos Suas Informações</h2>
      <p>Utilizamos as informações coletadas para as seguintes finalidades:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Criar e gerenciar sua conta</li>
        <li>Autenticar você e manter sua sessão</li>
        <li>Permitir a colaboração em viagens entre participantes</li>
        <li>Enviar e-mails transacionais (verificação, redefinição de senha, notificações de viagem)</li>
        <li>
          Fornecer sugestões de eventos com inteligência artificial (usando Google Gemini) — este recurso é ativado
          apenas quando você o solicita explicitamente, e apenas o destino, datas e contexto do evento são enviados ao
          serviço de IA. Nenhuma informação pessoal identificável é incluída nestas requisições.
        </li>
        <li>Melhorar e proteger o serviço</li>
        <li>Cumprir obrigações legais</li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">5. Compartilhamento e Divulgação de Dados</h2>

      <h3 className="font-medium">5.1 Compartilhamento com Participantes da Viagem</h3>
      <p>
        Por design, as informações que você adiciona a uma viagem ficam visíveis para outros participantes daquela
        viagem. Isso inclui seu nome, avatar e qualquer conteúdo que você crie ou envie dentro da viagem. Seu endereço
        de e-mail não é exposto diretamente a outros participantes através da interface do aplicativo.
      </p>

      <h3 className="font-medium">5.2 Prestadores de Serviço</h3>
      <p>Utilizamos prestadores de serviço terceiros para operar nossa infraestrutura:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>AWS (Amazon Web Services):</strong> Nosso aplicativo está hospedado na infraestrutura da AWS. Os dados
          são armazenados em regiões da AWS. Utilizamos Amazon RDS (PostgreSQL), Amazon S3 (armazenamento de arquivos),
          Amazon ElastiCache (cache) e Amazon SES (envio de e-mails).
        </li>
        <li>
          <strong>Google (OAuth):</strong> O Google é usado exclusivamente para autenticação quando você escolhe fazer
          login com o Google.
        </li>
        <li>
          <strong>Google Gemini AI:</strong> Usado apenas para sugestões opcionais de eventos quando você as solicita
          explicitamente. Nenhum dado pessoal é compartilhado.
        </li>
      </ul>

      <h3 className="font-medium">5.3 Cumprimento Legal</h3>
      <p>
        Podemos divulgar suas informações se exigido por lei, ordem judicial ou regulamentação governamental, ou se a
        divulgação for necessária para proteger nossos direitos, sua segurança ou a segurança de outros.
      </p>

      <h3 className="font-medium">5.4 Não Venda de Dados</h3>
      <p>
        Nós <strong>não</strong> vendemos, alugamos ou trocamos suas informações pessoais com terceiros. Seus dados são
        usados exclusivamente para fornecer e melhorar o serviço EzTrip.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">6. Segurança de Dados</h2>
      <p>Implementamos medidas técnicas e organizacionais apropriadas para proteger seus dados:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Todo o tráfego é criptografado usando TLS/SSL em trânsito</li>
        <li>Dados em repouso são criptografados no PostgreSQL</li>
        <li>
          Senhas são armazenadas com hash usando algoritmos criptográficos robustos (nunca armazenadas em texto puro)
        </li>
        <li>Refresh tokens são armazenados como hashes SHA-256</li>
        <li>Tokens de acesso JWT têm expiração curta (15 minutos)</li>
        <li>Parâmetros de estado OAuth expiram após 10 minutos</li>
        <li>Uploads de arquivos (avatars) são armazenados no S3 com URLs pré-assinadas que expiram após 10 minutos</li>
        <li>Tokens de sessão podem ser revogados pelo usuário a qualquer momento</li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">7. Retenção de Dados</h2>
      <p>Retemos seus dados pelos seguintes períodos:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Dados da conta:</strong> Mantidos enquanto sua conta estiver ativa. Quando você exclui sua conta, seus
          dados pessoais são desativados (marcados como inativos).
        </li>
        <li>
          <strong>Refresh tokens:</strong> Expiram automaticamente após 7 dias ou quando você sai da conta.
        </li>
        <li>
          <strong>Parâmetros de estado OAuth:</strong> Expirar após 10 minutos por segurança.
        </li>
        <li>
          <strong>Dados em cache:</strong> Expirar automaticamente (5 minutos para contexto de participante, 10 minutos
          para estado OAuth).
        </li>
        <li>
          <strong>Logs do servidor:</strong> Mantidos por um período limitado para fins operacionais e de segurança
          antes de serem anonimizados ou excluídos.
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">8. Seus Direitos</h2>
      <p>Dependendo da sua jurisdição, você pode ter os seguintes direitos em relação aos seus dados pessoais:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li>
          <strong>Acesso:</strong> Solicitar uma cópia dos dados pessoais que mantemos sobre você.
        </li>
        <li>
          <strong>Correção:</strong> Solicitar a correção de dados imprecisos ou incompletos.
        </li>
        <li>
          <strong>Exclusão:</strong> Solicitar a exclusão de sua conta e dados associados.
        </li>
        <li>
          <strong>Portabilidade de Dados:</strong> Solicitar uma cópia dos seus dados em formato estruturado e de uso
          comum.
        </li>
        <li>
          <strong>Retirar Consentimento:</strong> Retirar seu consentimento a qualquer momento (isso não afeta a
          legalidade do processamento antes da retirada).
        </li>
      </ul>
      <p>
        Para exercer qualquer um desses direitos, entre em contato conosco pelo e-mail{' '}
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
        .
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">9. Exclusão de Conta</h2>
      <p>
        Você pode excluir sua conta a qualquer momento através das configurações do seu perfil no aplicativo. Ao excluir
        sua conta:
      </p>
      <ul className="list-disc pl-6 space-y-1">
        <li>Sua conta é desativada (soft-delete)</li>
        <li>Todas as sessões ativas são revogadas</li>
        <li>Você é removido de todas as listas de participantes de viagens</li>
        <li>Se você era o único proprietário de uma viagem, a propriedade é transferida para outro participante</li>
        <li>
          Seus dados pessoais são mantidos em estado desativado para permitir possível recuperação da conta dentro de um
          período razoável
        </li>
      </ul>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">10. Alterações nesta Política</h2>
      <p>
        Podemos atualizar esta Política de Privacidade periodicamente. Notificaremos você sobre alterações materiais
        através do aplicativo ou por e-mail. A data de "Última atualização" no topo desta política indica quando foi
        revisada pela última vez. Seu uso continuado do serviço após as alterações constitui aceitação da política
        atualizada.
      </p>
    </section>

    <section className="space-y-4">
      <h2 className="text-lg font-semibold">11. Contato</h2>
      <p>
        Se você tiver alguma dúvida, preocupação ou solicitação em relação a esta Política de Privacidade ou nossas
        práticas de dados, entre em contato conosco:
      </p>
      <p>
        <a href="mailto:support@eztripapp.com" className="underline text-foreground">
          support@eztripapp.com
        </a>
      </p>

      <hr className="border-border" />

      <p className="text-sm text-muted-foreground">EzTrip &mdash; Operado por EzTripLabs</p>
    </section>
  </>
)
