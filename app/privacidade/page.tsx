import type { Metadata } from "next"
import { LegalPage, LegalPending } from "@/components/legal/legal-page"
import { legalText, showFullLegalText } from "@/lib/legal"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = { title: "Política de privacidade" }

export default function PrivacidadePage() {
  if (!showFullLegalText()) return <LegalPending title="Política de privacidade" />

  return (
    <LegalPage>
      <h1>Política de privacidade do No Trecho</h1>
      <p>Última atualização: {legalText("publishedAt")}</p>
      <p>
        Esta política explica quais dados pessoais o No Trecho usa, para quê, com quem eles são
        compartilhados e como exercer seus direitos. Ela segue a Lei Geral de Proteção de Dados
        (LGPD, Lei 13.709/2018).
      </p>
      <h2>1. Quem cuida dos seus dados</h2>
      <p>
        O No Trecho é oferecido por {legalText("name")}, {legalText("document")}, com endereço em{" "}
        {legalText("address")}, que usa o nome The Monkeys.
      </p>
      <p>Nosso papel muda conforme o dado:</p>
      <ul>
        <li>
          <strong>Dados que a transportadora cadastra</strong> (motoristas, clientes, fretes,
          finanças): a transportadora é a controladora e decide como usá-los. A The Monkeys é a
          operadora e segue as instruções dela.
        </li>
        <li>
          <strong>Dados do contrato, das contas de acesso, da segurança e do suporte:</strong> a The
          Monkeys é a controladora.
        </li>
      </ul>
      <p>
        Canal de privacidade:{" "}
        <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>, com o assunto
        “Privacidade”.
      </p>
      <h2>2. Quais dados usamos</h2>
      <table>
        <thead>
          <tr>
            <th>Quem</th>
            <th>Dados</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Usuários do escritório</td>
            <td>Nome, e-mail, função, senha protegida (não guardamos a senha em texto)</td>
          </tr>
          <tr>
            <td>Motoristas</td>
            <td>
              Nome, CPF, telefone, e-mail, foto, número, categoria e validade da CNH, imagens da CNH
              e outros documentos enviados pela transportadora
            </td>
          </tr>
          <tr>
            <td>Motoristas, no trabalho</td>
            <td>
              Fretes, quilometragem, ocorrências com local informado, abastecimentos, pedágios,
              comissões, adiantamentos e acertos
            </td>
          </tr>
          <tr>
            <td>Clientes da transportadora</td>
            <td>Nome, CPF ou CNPJ, e-mail, telefone, endereço e observações</td>
          </tr>
          <tr>
            <td>Responsável pela contratação</td>
            <td>Nome, contato, dados da empresa, plano e pagamentos</td>
          </tr>
          <tr>
            <td>Quem acessa o sistema</td>
            <td>
              Endereço IP, data e hora, ações feitas na conta e informações do aparelho ou navegador
            </td>
          </tr>
          <tr>
            <td>Quem fala com o suporte</td>
            <td>Contato e conteúdo da conversa</td>
          </tr>
        </tbody>
      </table>
      <p>
        Recebemos os dados da própria pessoa, da transportadora ou do uso do sistema. O No Trecho
        não acompanha a localização do celular por GPS. O registro de ocorrência pode ter
        coordenadas, se forem informadas.
      </p>
      <p>
        Não pedimos dados sensíveis, como os de saúde, e orientamos as transportadoras a não
        enviá-los. O No Trecho não é destinado a menores de 18 anos.
      </p>
      <h2>3. Para que usamos e com qual base legal</h2>
      <table>
        <thead>
          <tr>
            <th>Finalidade</th>
            <th>Base legal na LGPD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Criar contas e prestar o serviço contratado</td>
            <td>
              Execução de contrato (art. 7º, V) ou legítimo interesse, para usuários que não são
              parte do contrato (art. 7º, IX)
            </td>
          </tr>
          <tr>
            <td>Enviar redefinição de senha, avisos e o resumo mensal aos administradores</td>
            <td>Execução de contrato e legítimo interesse (art. 7º, V e IX)</td>
          </tr>
          <tr>
            <td>Cobrar e cumprir obrigações fiscais</td>
            <td>Execução de contrato e obrigação legal (art. 7º, V e II)</td>
          </tr>
          <tr>
            <td>Proteger contas, registrar ações e investigar falhas</td>
            <td>Legítimo interesse e obrigação legal (art. 7º, IX e II)</td>
          </tr>
          <tr>
            <td>Dar suporte</td>
            <td>Execução de contrato e legítimo interesse (art. 7º, V e IX)</td>
          </tr>
          <tr>
            <td>Medir visitas às páginas, sem identificar a pessoa</td>
            <td>Legítimo interesse (art. 7º, IX)</td>
          </tr>
          <tr>
            <td>Defender direitos em processos</td>
            <td>Exercício regular de direitos (art. 7º, VI)</td>
          </tr>
        </tbody>
      </table>
      <p>
        Para os dados cadastrados pela transportadora, é ela quem define a finalidade e a base
        legal, como o contrato com o motorista ou uma obrigação legal.
      </p>
      <p>
        Não vendemos dados pessoais, não os usamos para propaganda de terceiros e não tomamos
        decisões sobre pessoas de forma totalmente automática.
      </p>
      <h2>4. Quem pode ver os dados</h2>
      <ul>
        <li>
          <strong>Dentro da transportadora:</strong> usuários autorizados, conforme a função. Cada
          empresa acessa só a própria conta.
        </li>
        <li>
          <strong>The Monkeys:</strong> pessoas autorizadas, quando for preciso para suporte,
          manutenção ou segurança.
        </li>
        <li>
          <strong>Autoridades:</strong> quando a lei ou uma ordem válida exigir.
        </li>
        <li>
          <strong>Fornecedores:</strong> os da lista abaixo, no que for necessário para o serviço.
        </li>
      </ul>
      <table>
        <thead>
          <tr>
            <th>Fornecedor</th>
            <th>Para que serve</th>
            <th>Onde trata os dados</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Supabase</td>
            <td>Banco de dados e arquivos</td>
            <td>Banco em São Paulo, Brasil; o fornecedor pode ter acesso de outros países</td>
          </tr>
          <tr>
            <td>Railway</td>
            <td>Servidor do sistema</td>
            <td>Estados Unidos</td>
          </tr>
          <tr>
            <td>Vercel</td>
            <td>Hospedagem das páginas e medição de visitas</td>
            <td>Estados Unidos e outros países</td>
          </tr>
          <tr>
            <td>Resend</td>
            <td>Envio de e-mails</td>
            <td>Estados Unidos</td>
          </tr>
          <tr>
            <td>{legalText("backupPlace")}</td>
            <td>Cópias de segurança</td>
            <td>{legalText("backupCountry")}</td>
          </tr>
          <tr>
            <td>Google Maps</td>
            <td>Mapa da rota na tela do frete</td>
            <td>Estados Unidos e outros países</td>
          </tr>
          <tr>
            <td>ViaCEP</td>
            <td>Busca de endereço pelo CEP</td>
            <td>Brasil</td>
          </tr>
        </tbody>
      </table>
      <p>
        O Google recebe a origem e o destino mostrados no mapa e dados técnicos do navegador, como o
        IP. O ViaCEP recebe o CEP digitado e dados técnicos. Se você falar conosco por WhatsApp ou
        Gmail, esses serviços também tratam os dados da conversa, conforme as políticas deles.
      </p>
      <h2>5. Envio de dados para outros países</h2>
      <p>
        Alguns fornecedores tratam dados fora do Brasil, principalmente nos Estados Unidos. O envio
        serve para hospedar o sistema, processar pedidos, guardar cópias de segurança, mandar
        e-mails e mostrar mapas. Ele dura enquanto o serviço for usado e pelos prazos da seção 6.
      </p>
      <p>
        Essas transferências se apoiam em {legalText("transferMechanism")}. A The Monkeys responde
        por escolher os fornecedores e limitar os dados enviados. Os fornecedores respondem por
        proteger os dados que recebem. Você pode pedir mais informações pelo canal de privacidade.
      </p>
      <h2>6. Por quanto tempo guardamos</h2>
      <table>
        <thead>
          <tr>
            <th>Dado</th>
            <th>Prazo</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Dados cadastrados pela transportadora</td>
            <td>
              Durante o contrato, por 30 dias para retirada de cópia e por até mais 30 dias para
              exclusão
            </td>
          </tr>
          <tr>
            <td>Cópias de segurança</td>
            <td>Até {legalText("backupRetention")}</td>
          </tr>
          <tr>
            <td>Registro de ações na conta, com IP</td>
            <td>12 meses</td>
          </tr>
          <tr>
            <td>Sessão de acesso</td>
            <td>Até 7 dias sem renovação</td>
          </tr>
          <tr>
            <td>Link para redefinir a senha</td>
            <td>1 hora</td>
          </tr>
          <tr>
            <td>Contrato e pagamentos</td>
            <td>5 anos após o fim do contrato, ou o prazo que a lei exigir</td>
          </tr>
          <tr>
            <td>Conversas de suporte</td>
            <td>Até 12 meses após o fim do atendimento</td>
          </tr>
        </tbody>
      </table>
      <p>
        Quando um cadastro é excluído na tela, ele deixa de aparecer, mas pode ficar guardado até o
        fim do contrato para manter o histórico de fretes e contas. Um pedido de exclusão definitiva
        é analisado conforme a seção 8. Podemos guardar dados por mais tempo quando a lei exigir ou
        para defesa em processos.
      </p>
      <h2>7. Como protegemos</h2>
      <p>
        Usamos conexão criptografada, senhas protegidas, acesso por função, separação dos dados de
        cada empresa no banco, registro de ações, limite de tentativas de acesso, monitoramento e
        cópias de segurança.
      </p>
      <p>
        Nenhum sistema é totalmente seguro. Se houver incidente com risco ou dano relevante nos
        dados que controlamos, avisaremos as pessoas afetadas e a ANPD nos prazos legais. Se o
        incidente atingir dados controlados pela transportadora, avisaremos a ela para que tome as
        medidas previstas em lei, e vamos ajudá-la.
      </p>
      <h2>8. Seus direitos</h2>
      <p>Você pode pedir:</p>
      <ul>
        <li>confirmação de que usamos seus dados e acesso a eles;</li>
        <li>correção de dados incompletos, errados ou desatualizados;</li>
        <li>
          anonimização, bloqueio ou exclusão de dados desnecessários, excessivos ou usados fora da
          lei;
        </li>
        <li>portabilidade, conforme as regras da ANPD;</li>
        <li>informação sobre com quem compartilhamos seus dados;</li>
        <li>retirada do consentimento e exclusão dos dados, quando o uso depender dele;</li>
        <li>oposição a uso que descumpra a lei.</li>
      </ul>
      <p>
        <strong>Se você é motorista ou cliente de uma transportadora,</strong> faça o pedido
        primeiro a ela, que controla esses dados. Se o pedido chegar a nós, encaminharemos à
        transportadora e avisaremos você.
      </p>
      <p>
        <strong>Nos demais casos,</strong> escreva para{" "}
        <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a>. Respondemos em
        até 15 dias, sem custo. Podemos pedir uma informação para confirmar sua identidade. Alguns
        dados podem ser mantidos quando a lei permitir, e explicaremos o motivo.
      </p>
      <p>
        Você também pode reclamar à{" "}
        <a href="https://www.gov.br/anpd/pt-br" target="_blank" rel="noopener noreferrer">
          ANPD
        </a>
        .
      </p>
      <h2>9. Cookies e dados no navegador</h2>
      <table>
        <thead>
          <tr>
            <th>Nome ou tipo</th>
            <th>Para que serve</th>
            <th>Duração</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>tmt_session e tmt_refresh</td>
            <td>Manter o usuário conectado</td>
            <td>Até 7 dias</td>
          </tr>
          <tr>
            <td>Preferências de tela</td>
            <td>Lembrar tema e formato das tabelas</td>
            <td>Até serem apagadas no navegador</td>
          </tr>
          <tr>
            <td>Dados da sessão</td>
            <td>Identificar a empresa aberta</td>
            <td>Até fechar a aba ou sair</td>
          </tr>
        </tbody>
      </table>
      <p>
        Eles são necessários para o sistema funcionar ou lembrar suas escolhas. Não usamos cookies
        de propaganda. O mapa do Google, quando aberto, pode usar cookies próprios, conforme a{" "}
        <a
          href="https://policies.google.com/privacy?hl=pt-BR"
          target="_blank"
          rel="noopener noreferrer"
        >
          política do Google
        </a>
        .
      </p>
      <h2>10. Mudanças nesta política</h2>
      <p>
        Podemos atualizar esta política. A data no início mostra a versão atual. Mudanças
        importantes serão avisadas por e-mail ou no sistema antes de valer.
      </p>
    </LegalPage>
  )
}
