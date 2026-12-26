import type { Metadata } from "next"
import Link from "next/link"
import { LegalPage, LegalPending } from "@/components/legal/legal-page"
import { legalText, showFullLegalText } from "@/lib/legal"
import { siteConfig } from "@/lib/site-config"

export const metadata: Metadata = { title: "Termos de uso" }

export default function TermosPage() {
  if (!showFullLegalText()) return <LegalPending title="Termos de uso" />

  return (
    <LegalPage>
      <h1>Termos de uso do No Trecho</h1>
      <p>Última atualização: {legalText("publishedAt")}</p>
      <p>
        Estes termos regulam o uso do No Trecho, sistema de gestão para transportadoras. Ao
        contratar o serviço ou usar uma conta, você concorda com eles. Se não concordar, não use o
        No Trecho.
      </p>
      <h2>1. Quem somos</h2>
      <p>
        O No Trecho é oferecido por {legalText("name")}, {legalText("document")}, com endereço em{" "}
        {legalText("address")}, que usa o nome The Monkeys (“The Monkeys” ou “nós”).
      </p>
      <p>
        Contato: <a href={`mailto:${siteConfig.supportEmail}`}>{siteConfig.supportEmail}</a> ou
        WhatsApp (51) 99133-6802.
      </p>
      <h2>2. Palavras usadas aqui</h2>
      <ul>
        <li>
          <strong>Transportadora:</strong> a empresa ou o profissional que contrata o No Trecho.
        </li>
        <li>
          <strong>Usuário:</strong> cada pessoa que acessa a conta da Transportadora, como
          administrador, operador, financeiro ou motorista.
        </li>
        <li>
          <strong>Dados da Transportadora:</strong> tudo o que a Transportadora e seus usuários
          cadastram no sistema.
        </li>
        <li>
          <strong>Proposta:</strong> a mensagem ou o documento em que combinamos plano, preço e
          vencimento com a Transportadora.
        </li>
      </ul>
      <h2>3. O que o No Trecho faz</h2>
      <p>
        O No Trecho ajuda a Transportadora a organizar fretes, frota, manutenção, motoristas,
        clientes, abastecimentos, pedágios, receitas, despesas, comissões e acertos com motoristas.
        O acesso é pela internet, no computador ou no celular.
      </p>
      <p>
        Os recursos disponíveis são os que estão no sistema na data do uso. Ideias e novidades que
        comentarmos não são promessa de entrega, salvo se constarem na Proposta.
      </p>
      <h2>4. O que o No Trecho não faz</h2>
      <ul>
        <li>
          Não emite CT-e, MDF-e, nota fiscal, CIOT nem outro documento fiscal ou de transporte. A
          Transportadora continua usando o seu emissor.
        </li>
        <li>Não substitui contador, advogado ou responsável técnico.</li>
        <li>
          Não rastreia caminhões por GPS. O andamento da viagem depende do que os usuários
          registram.
        </li>
        <li>
          Não faz pagamentos nem movimenta dinheiro. Os lançamentos financeiros são apenas controle.
        </li>
      </ul>
      <p>
        Relatórios, margens e comissões são calculados com os dados informados pelos usuários.
        Confira os números antes de pagar alguém, recolher impostos ou tomar decisões importantes.
      </p>
      <h2>5. Conta e acesso</h2>
      <p>
        5.1. A conta da Transportadora é criada por nós depois da contratação. O primeiro
        administrador recebe uma senha provisória e deve trocá-la.
      </p>
      <p>
        5.2. O administrador cria, altera e remove os demais acessos. Quem contrata declara ter
        poderes para representar a Transportadora.
      </p>
      <p>
        5.3. Cada acesso é pessoal. O usuário deve guardar a senha em sigilo e avisar o
        administrador, ou a nós, se suspeitar de uso indevido.
      </p>
      <p>
        5.4. A Transportadora deve retirar o acesso de quem se desliga da empresa. Ela responde pelo
        que for feito com os acessos que criou, exceto quando o problema vier de falha nossa.
      </p>
      <p>5.5. O No Trecho é destinado a maiores de 18 anos.</p>
      <h2>6. Responsabilidades da Transportadora</h2>
      <p>A Transportadora deve:</p>
      <ul>
        <li>cadastrar dados verdadeiros e mantê-los atualizados;</li>
        <li>cumprir as leis de transporte, trânsito, trabalho e impostos que se aplicam a ela;</li>
        <li>
          ter motivo legal para cadastrar dados de motoristas, clientes e outras pessoas, e
          informá-las sobre esse uso;
        </li>
        <li>
          enviar só os documentos necessários e não cadastrar exames ou outros dados de saúde;
        </li>
        <li>orientar os motoristas a não usar o celular enquanto dirigem.</li>
      </ul>
      <h2>7. Usos proibidos</h2>
      <p>Não é permitido:</p>
      <ul>
        <li>usar o No Trecho para atividade ilegal ou para prejudicar alguém;</li>
        <li>tentar acessar dados de outra empresa ou burlar a segurança;</li>
        <li>enviar vírus ou sobrecarregar o sistema de propósito;</li>
        <li>copiar, revender, alugar ou tentar extrair o código do sistema;</li>
        <li>acessar o sistema por robôs sem nossa autorização por escrito.</li>
      </ul>
      <p>
        Quem encontrar uma falha de segurança deve nos avisar pelos contatos da cláusula 1 e não
        deve divulgá-la antes da correção.
      </p>
      <h2>8. Preço e pagamento</h2>
      <p>
        8.1. O No Trecho é cobrado por mensalidade, conforme a quantidade de caminhões cadastrados.
        O plano, o valor e o vencimento ficam na Proposta.
      </p>
      <p>8.2. O pagamento é feito por Pix ou boleto. Os impostos sobre o serviço seguem a lei.</p>
      <p>
        8.3. Se a frota passar do limite do plano, avisamos a Transportadora. O novo valor só vale a
        partir da mensalidade seguinte ao aviso, e a Transportadora pode reduzir a frota cadastrada
        ou cancelar.
      </p>
      <p>
        8.4. O preço pode ser reajustado uma vez a cada 12 meses pela variação do IPCA. Qualquer
        outra mudança de preço será avisada com pelo menos 30 dias de antecedência.
      </p>
      <p>
        8.5. No atraso, podem ser cobrados multa de 2% e juros de 1% ao mês, proporcionais aos dias.
      </p>
      <h2>9. Atraso e suspensão</h2>
      <p>
        9.1. Se a mensalidade não for paga, avisamos por e-mail ou WhatsApp. Depois de 15 dias de
        atraso, e com aviso de pelo menos 5 dias, podemos suspender o acesso.
      </p>
      <p>
        9.2. Durante a suspensão, os dados ficam guardados e a mensalidade deixa de ser cobrada. O
        acesso volta em até 1 dia útil após o pagamento do que estiver em aberto.
      </p>
      <p>
        9.3. Se a suspensão durar mais de 60 dias, podemos encerrar o contrato, com aviso prévio de
        10 dias. Nesse caso vale a cláusula 11.
      </p>
      <p>
        9.4. Podemos suspender um acesso de imediato se houver risco à segurança, uso ilegal ou
        ordem de autoridade. Avisaremos o motivo assim que for possível.
      </p>
      <h2>10. Cancelamento</h2>
      <p>
        10.1. Não há fidelidade nem multa de cancelamento. A Transportadora pode cancelar quando
        quiser, pelos contatos da cláusula 1. O acesso continua até o fim do período já pago.
      </p>
      <p>10.2. Quem cancelar em até 7 dias da primeira contratação recebe de volta o que pagou.</p>
      <p>
        10.3. Nós podemos encerrar o serviço com aviso de 60 dias, devolvendo valores pagos por
        período não usado. Em caso de violação grave destes termos, o encerramento pode ser
        imediato.
      </p>
      <h2>11. O que acontece com os dados no fim do contrato</h2>
      <p>
        11.1. Os Dados da Transportadora são dela. Durante o contrato e por 30 dias após o fim, ela
        pode pedir uma cópia dos cadastros, fretes e lançamentos em planilha (CSV), além dos
        documentos enviados. A entrega é feita em até 10 dias úteis, sem custo.
      </p>
      <p>
        11.2. Depois desses 30 dias, apagamos os dados dos sistemas em uso em até 30 dias. As cópias
        de segurança são apagadas em até {legalText("backupRetention")}.
      </p>
      <p>
        11.3. Podemos guardar o que a lei exigir ou o que for necessário para defesa em processos,
        pelo prazo correspondente.
      </p>
      <h2>12. Suporte, manutenção e disponibilidade</h2>
      <p>
        12.1. O suporte é por WhatsApp e e-mail, de segunda a sexta, das {legalText("supportHours")}
        , exceto feriados.
      </p>
      <p>
        12.2. Trabalhamos para manter o No Trecho disponível todos os dias e fazemos cópias de
        segurança. Mesmo assim, o serviço depende de internet e de fornecedores, e pode ter
        interrupções. Não garantimos funcionamento sem falhas.
      </p>
      <p>
        12.3. Quando possível, avisamos sobre manutenções programadas e as fazemos em horários de
        menor uso.
      </p>
      <p>
        12.4. Se o sistema ficar fora do ar por mais de 24 horas seguidas por falha nossa, a
        Transportadora pode pedir desconto proporcional na mensalidade seguinte.
      </p>
      <h2>13. Dados pessoais</h2>
      <p>
        13.1. A <Link href="/privacidade">Política de Privacidade</Link> explica como tratamos dados
        pessoais e faz parte destes termos.
      </p>
      <p>
        13.2. Para os dados que a Transportadora cadastra, como os de motoristas e clientes, ela é a{" "}
        <strong>controladora</strong>: decide quais dados usar e para quê. The Monkeys é a{" "}
        <strong>operadora</strong>: trata esses dados em nome dela.
      </p>
      <p>13.3. Como operadora, nós:</p>
      <ul>
        <li>
          tratamos os dados só para prestar o serviço e seguir as instruções da Transportadora,
          dadas nestes termos e no uso do sistema;
        </li>
        <li>não vendemos os dados nem os usamos para propaganda;</li>
        <li>limitamos o acesso a quem precisa dele e exigimos sigilo;</li>
        <li>adotamos medidas de segurança compatíveis com o serviço;</li>
        <li>
          ajudamos a Transportadora a responder pedidos de titulares e da Agência Nacional de
          Proteção de Dados (ANPD);
        </li>
        <li>
          avisamos a Transportadora em até 2 dias úteis após confirmar incidente que atinja os dados
          dela, com as informações disponíveis;
        </li>
        <li>devolvemos e apagamos os dados conforme a cláusula 11.</li>
      </ul>
      <p>
        13.4. A Transportadora autoriza o uso dos fornecedores listados na Política de Privacidade.
        Avisaremos com 15 dias de antecedência antes de incluir ou trocar fornecedor que trate esses
        dados. Se não concordar, ela pode cancelar sem custo.
      </p>
      <p>
        13.5. Mediante pedido, fornecemos as informações necessárias para mostrar que cumprimos esta
        cláusula, preservando segredos de negócio e dados de outros clientes.
      </p>
      <h2>14. Propriedade do sistema</h2>
      <p>
        O No Trecho, seu código, visual, marca e textos pertencem à The Monkeys ou a quem os
        licenciou. A Transportadora recebe direito de uso, limitado, não exclusivo e não
        transferível, enquanto o contrato estiver ativo.
      </p>
      <p>
        Podemos usar sugestões para melhorar o sistema, sem obrigação de pagamento. Só citamos o
        nome ou a logo da Transportadora em divulgação com autorização dela.
      </p>
      <h2>15. Sigilo</h2>
      <p>
        Cada parte deve manter em sigilo as informações reservadas que receber da outra, durante o
        contrato e por 2 anos depois dele. O sigilo de dados pessoais continua enquanto eles
        estiverem guardados. Isso não vale para informação pública ou que a lei obrigue a revelar.
      </p>
      <h2>16. Limites de responsabilidade</h2>
      <p>16.1. Cada parte responde pelos danos diretos que causar à outra.</p>
      <p>
        16.2. Não respondemos por dados errados informados por usuários, por falhas de internet ou
        de aparelhos da Transportadora, nem por multas e impostos decorrentes das obrigações dela.
      </p>
      <p>
        16.3. Nossa responsabilidade total fica limitada ao valor pago pela Transportadora nos 12
        meses anteriores ao fato. Não respondemos por lucros que ela deixar de ter.
      </p>
      <p>
        16.4. Esses limites não valem para dolo, culpa grave, direitos dos titulares de dados
        pessoais ou qualquer situação em que a lei não permita limitar a responsabilidade.
      </p>
      <h2>17. Mudanças nestes termos</h2>
      <p>
        Podemos atualizar estes termos. Mudanças importantes serão avisadas por e-mail ou no sistema
        com pelo menos 30 dias de antecedência. Se não concordar, a Transportadora pode cancelar sem
        custo antes de a mudança valer.
      </p>
      <h2>18. Disposições finais</h2>
      <p>
        18.1. Se houver diferença entre estes termos e a Proposta, vale a Proposta para preço, plano
        e condições comerciais. Para os demais assuntos, valem estes termos.
      </p>
      <p>
        18.2. Se uma cláusula for considerada inválida, as demais continuam valendo. Deixar de
        cobrar uma obrigação uma vez não significa abrir mão dela.
      </p>
      <p>
        18.3. Valem as leis do Brasil. Antes de ir à Justiça, as partes tentarão resolver o problema
        conversando por até 15 dias, salvo urgência.
      </p>
      <p>
        18.4. O foro é o da comarca de {legalText("forum")}. Se a lei garantir à Transportadora ou
        ao usuário outro foro, vale o que a lei garantir.
      </p>
    </LegalPage>
  )
}
