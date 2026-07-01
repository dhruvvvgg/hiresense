import fs from 'fs';

async function fetchFile(file: string) {
  const url = `https://raw.githubusercontent.com/dhruvvvgg/hiring-portal/main/${file}`;
  console.log(`Fetching ${file}...`);
  try {
    const res = await fetch(url);
    if (res.ok) {
      const text = await res.text();
      fs.writeFileSync(file, text, 'utf-8');
      console.log(`Saved ${file}`);
    } else {
      console.error(`Failed to fetch ${file}: ${res.statusText}`);
    }
  } catch (e) {
    console.error(`Error for ${file}:`, e);
  }
}

fetchFile('scorer.py');
