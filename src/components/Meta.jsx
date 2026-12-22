const SITE = 'https://rattle.run';

/** What search engines and link previews show for a page. The parts that never change are in index.html. */
export default function Meta({ title, about, path, image = '/share/rattle-run.png', imageAlt = 'Proved, or just compiled? We rebuild Rattle projects with their proofs on.' }) {
  return (
    <>
      <title>{title}</title>
      <meta name="description" content={about} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={about} />
      <meta property="og:url" content={SITE + path} />
      <meta property="og:image" content={SITE + image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={imageAlt} />
      <link rel="canonical" href={SITE + path} />
    </>
  );
}
