import { Link } from 'react-router-dom';

/** O que o site guarda, quem vê e como apagar. Mudou o que o site guarda? Mude aqui também. */
export default function Privacidade() {
  return (
    <section
      className="tela-estreita texto-corrido"
      aria-labelledby="titulo-privacidade"
      data-testid="tela-privacidade"
    >
      <h1 id="titulo-privacidade">Privacidade</h1>
      <p>Aqui está, em palavras simples, o que o site guarda sobre você e como apagar.</p>

      <h2>Sem conta</h2>
      <p>
        Você pode ler a Bíblia sem criar conta. O último capítulo aberto, os capítulos lidos, os
        versículos marcados e o tamanho da letra ficam só neste navegador. Não enviamos nada disso.
      </p>

      <h2>O que guardamos com a conta</h2>
      <ul>
        <li>Seu nome, seu e-mail e sua senha. A senha é embaralhada: ninguém consegue lê-la.</li>
        <li>Suas respostas do quiz, seus pontos e suas batalhas.</li>
        <li>O que você publica, suas fotos, suas dúvidas e seus avisos.</li>
        <li>Seus amigos, quem você bloqueou e o que você denunciou.</li>
        <li>
          Por 15 minutos, quantas vezes a senha foi digitada errada e de qual rede, em código. Isso
          protege a sua conta.
        </li>
      </ul>

      <h2>Quem vê</h2>
      <ul>
        <li>Quem tem conta no site vê seu nome, seus pontos, suas publicações e suas fotos.</li>
        <li>Quem administra o site também vê seu e-mail, suas dúvidas e as denúncias.</li>
        <li>Uma foto publicada abre para quem tiver o endereço exato dela.</li>
        <li>Quem você bloqueia não vê o que você publica.</li>
      </ul>
      <p>
        O site não tem propaganda, não vende seus dados e não acompanha o que você faz em outros
        sites. Os dados ficam guardados nos serviços de internet que mantêm o site no ar.
      </p>

      <h2>Crianças e adolescentes</h2>
      <p>
        Se você tem menos de 18 anos, crie a conta junto com sua mãe, seu pai ou quem cuida de você.
        Não publique seu endereço, sua escola nem seu telefone.
      </p>

      <h2>Como apagar</h2>
      <p>
        Você apaga cada publicação no próprio feed. Para apagar a conta inteira, entre e abra o{' '}
        <Link to="/perfil">Perfil</Link>. Tudo o que é seu some na hora e não tem volta. Só as
        batalhas já encerradas continuam no placar do seu adversário, sem o seu nome.
      </p>
      <p>
        Para apagar o que está só neste navegador, limpe os dados deste site nas configurações dele.
      </p>

      <h2>Perguntas</h2>
      <p>
        Escreva em <Link to="/duvidas">Dúvidas</Link>. Quem administra o site responde por lá.
      </p>
      <p className="nota">Atualizada em 25 de dezembro de 2026.</p>
    </section>
  );
}
