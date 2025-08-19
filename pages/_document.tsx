import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="ko">
      <Head>
        <meta charSet="utf-8" />
        <link rel="icon" href="/favicon.ico" />
        <meta name="description" content="개발자를 위한 채용정보 크롤링 및 지원 관리 도구" />
        <meta name="keywords" content="채용정보, 개발자, 구직, 크롤링, 지원관리" />
        <meta name="author" content="GoToJob" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}