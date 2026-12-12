import express from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';

const app = express();
const port = 3001;
const dataFile = 'backend/dados.json';
const tempFile = 'backend/dados.tmp.json';
const photosFolder = 'backend/fotos';
const photoExtensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 3, fieldSize: 4096 }
});

app.use('/api/fotos', express.static(photosFolder, {
  setHeaders(response) {
    response.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

function readPlaces() {
  return JSON.parse(readFileSync(dataFile, 'utf8'));
}

function withRating(place) {
  const reviewCount = place.reviews.length;
  const sum = place.reviews.reduce((total, review) => total + review.rating, 0);
  const rating = reviewCount > 0 ? Math.round(sum / reviewCount * 10) / 10 : 0;
  return { ...place, rating, reviewCount };
}

app.get('/api/lugares', (request, response) => {
  try {
    response.json(readPlaces().map(withRating));
  }
  catch (error) {
    console.error('Erro ao ler o catálogo:', error.message);
    response.status(500).json({ message: 'Não foi possível carregar os lugares.' });
  }
});

app.get('/api/lugares/:id', (request, response) => {
  try {
    const place = readPlaces().find(place => place.id === request.params.id);

    if (!place) {
      response.status(404).json({ message: 'Lugar não encontrado.' });
      return;
    }

    response.json(withRating(place));
  }
  catch (error) {
    console.error('Erro ao ler o lugar:', error.message);
    response.status(500).json({ message: 'Não foi possível carregar o lugar.' });
  }
});

app.post('/api/lugares/:id/avaliacoes', upload.single('foto'), (request, response) => {
  const { autor, nota, comentario } = request.body || {};
  const author = typeof autor === 'string' ? autor.trim() : '';
  const comment = typeof comentario === 'string' ? comentario.trim() : '';
  const rating = Number(nota);

  if (!author || author.length > 80 || !comment || comment.length > 500 ||
      typeof nota !== 'string' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    response.status(400).json({ message: 'Preencha o nome, o comentário e uma nota de 1 a 5.' });
    return;
  }

  const photo = request.file;
  const extension = photo ? photoExtensions[photo.mimetype] : '';
  if (photo && (!extension || !photo.size)) {
    response.status(400).json({ message: 'Escolha uma foto JPG, PNG ou WebP.' });
    return;
  }

  let photoPath;
  let updatedPlace;
  try {
    const places = readPlaces();
    const place = places.find(place => place.id === request.params.id);

    if (!place) {
      response.status(404).json({ message: 'Lugar não encontrado.' });
      return;
    }

    const review = { id: randomUUID(), author, rating, comment };
    if (photo) {
      mkdirSync(photosFolder, { recursive: true });
      const filename = review.id + extension;
      photoPath = photosFolder + '/' + filename;
      writeFileSync(photoPath, photo.buffer);
      review.photo = '/api/fotos/' + filename;
      review.photoAlt = 'Foto enviada por ' + author;
    }

    place.reviews.push(review);
    writeFileSync(tempFile, JSON.stringify(places, null, 2) + '\n');
    updatedPlace = withRating(place);
    renameSync(tempFile, dataFile);
  }
  catch (error) {
    console.error('Erro ao salvar a avaliação:', error.message);
    if (photoPath) {
      try {
        rmSync(photoPath, { force: true });
      }
      catch (removeError) {
        console.error('Erro ao remover a foto:', removeError.message);
      }
    }
    response.status(500).json({ message: 'Não foi possível salvar a avaliação.' });
    return;
  }

  response.status(201).json(updatedPlace);
});

app.use('/api', (request, response) => {
  response.status(404).json({ message: 'Rota não encontrada.' });
});

app.use((error, request, response, next) => {
  if (error.code === 'LIMIT_FILE_SIZE') {
    response.status(413).json({ message: 'A foto deve ter até 5 MB.' });
    return;
  }

  response.status(400).json({ message: 'Não foi possível ler o formulário da avaliação.' });
});

app.listen(port, '127.0.0.1', () => {
  console.log(`Backend disponível em http://127.0.0.1:${port}`);
});
