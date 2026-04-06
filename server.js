import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import axios from "axios";
import { PrismaClient } from "@prisma/client";

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const TMDB_API_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/w780";
const ROOM_CODE_LENGTH = 6;
const MOVIE_BUFFER_MIN = 20;

const demoMovies = [
  {
    movieId: 603692,
    title: "John Wick: Chapter 4",
    overview: "John Wick uncovers a path to defeating the High Table, but old alliances and brutal new enemies stand in the way.",
    posterPath: "/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg",
    backdropPath: "/h8gHn0OzBoaefsYseUByqsmEDMY.jpg",
    releaseDate: "2023-03-22",
    score: 7.7,
    language: "en",
  },
  {
    movieId: 872585,
    title: "Oppenheimer",
    overview: "J. Robert Oppenheimer leads the Manhattan Project while wrestling with the moral cost of building the atomic bomb.",
    posterPath: "/ptpr0kGAckfQkJeJIt8st5dglvd.jpg",
    backdropPath: "/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg",
    releaseDate: "2023-07-19",
    score: 8.1,
    language: "en",
  },
  {
    movieId: 693134,
    title: "Dune: Part Two",
    overview: "Paul Atreides unites with the Fremen to seek justice while facing prophecy, war, and a future only he can see.",
    posterPath: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg",
    backdropPath: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
    releaseDate: "2024-02-27",
    score: 8.3,
    language: "en",
  },
  {
    movieId: 157336,
    title: "Interstellar",
    overview: "A team of explorers travels through a wormhole in space in an attempt to ensure humanity's survival.",
    posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    backdropPath: "/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg",
    releaseDate: "2014-11-05",
    score: 8.4,
    language: "en",
  },
  {
    movieId: 155,
    title: "The Dark Knight",
    overview: "Batman raises the stakes in his war on crime as the Joker unleashes chaos across Gotham City.",
    posterPath: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    backdropPath: "/hqkIcbrOHL86UncnHIsHVcVmzue.jpg",
    releaseDate: "2008-07-16",
    score: 8.5,
    language: "en",
  },
  {
    movieId: 550,
    title: "Fight Club",
    overview: "An office worker and a soap maker build an underground club that grows into something far more dangerous.",
    posterPath: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    backdropPath: "/rr7E0NoGKxvbkb89eR1GwfoYjpA.jpg",
    releaseDate: "1999-10-15",
    score: 8.4,
    language: "en",
  },
  {
    movieId: 24428,
    title: "The Avengers",
    overview: "Nick Fury assembles Earth's mightiest heroes when an unexpected threat puts the planet on the edge of disaster.",
    posterPath: "/RYMX2wcKCBAr24UyPD7xwmjaTn.jpg",
    backdropPath: "/9BBTo63ANSmhC4e6r62OJFuK2GL.jpg",
    releaseDate: "2012-04-25",
    score: 7.7,
    language: "en",
  },
  {
    movieId: 680,
    title: "Pulp Fiction",
    overview: "The lives of hitmen, a boxer, a gangster's wife, and diner bandits weave together in four violent stories.",
    posterPath: "/vQWk5YBFWF4bZaofAbv0tShwBvQ.jpg",
    backdropPath: "/suaEOtk1N1sgg2MTM7oZd2cfVp3.jpg",
    releaseDate: "1994-09-10",
    score: 8.5,
    language: "en",
  },
  {
    movieId: 13,
    title: "Forrest Gump",
    overview: "A kindhearted man from Alabama witnesses and influences several defining moments in twentieth-century America.",
    posterPath: "/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg",
    backdropPath: "/3h1JZGDhZ8nzxdgvkxha0qBqi05.jpg",
    releaseDate: "1994-06-23",
    score: 8.5,
    language: "en",
  },
  {
    movieId: 354912,
    title: "Coco",
    overview: "A young aspiring musician enters the Land of the Dead to uncover his family's story and follow his passion.",
    posterPath: "/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg",
    backdropPath: "/askg3SMvhqEl4OL52YuvdtY40Yb.jpg",
    releaseDate: "2017-10-27",
    score: 8.2,
    language: "en",
  },
  {
    movieId: 637,
    title: "Life Is Beautiful",
    overview: "A father uses humor and imagination to protect his son from the horrors surrounding them during World War II.",
    posterPath: "/74hLDKjD5aGYOotO6esUVaeISa2.jpg",
    backdropPath: "/9zRzFJuaj0CHIOhAkcCcFTvyu2X.jpg",
    releaseDate: "1997-12-20",
    score: 8.4,
    language: "it",
  },
  {
    movieId: 1124,
    title: "The Prestige",
    overview: "Two rival magicians become consumed by obsession, sabotage, and secrets in their battle for the perfect illusion.",
    posterPath: "/bdN3gXuIZYaJP7ftKK2sU0nPtEA.jpg",
    backdropPath: "/8uO0gUM8aNqYLs1OsTBQiXu0fEv.jpg",
    releaseDate: "2006-10-17",
    score: 8.2,
    language: "en",
  },
];

const movieCache = {
  items: [],
  ids: new Set(),
  nextPage: 1,
  source: "demo",
};

function getTmdbAuth() {
  if (process.env.TMDB_READ_ACCESS_TOKEN) {
    return {
      headers: {
        Authorization: `Bearer ${process.env.TMDB_READ_ACCESS_TOKEN}`,
      },
    };
  }

  if (process.env.TMDB_API_KEY) {
    return {
      params: {
        api_key: process.env.TMDB_API_KEY,
      },
    };
  }

  return null;
}

function toPosterUrl(posterPath) {
  return posterPath ? `${TMDB_IMAGE_BASE}${posterPath}` : "https://placehold.co/780x1170/11111c/f5f4fb?text=No+Poster";
}

function normalizeMovie(movie) {
  return {
    movieId: movie.id ?? movie.movieId,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.poster_path ?? movie.posterPath ?? null,
    backdropPath: movie.backdrop_path ?? movie.backdropPath ?? null,
    releaseDate: movie.release_date ?? movie.releaseDate ?? null,
    score: typeof movie.vote_average === "number" ? movie.vote_average : movie.score ?? null,
    language: movie.original_language ?? movie.language ?? null,
  };
}

function serializeMovie(movie) {
  return {
    movieId: movie.movieId,
    title: movie.title,
    overview: movie.overview,
    posterPath: movie.posterPath,
    backdropPath: movie.backdropPath,
    posterUrl: toPosterUrl(movie.posterPath),
    backdropUrl: movie.backdropPath ? `${TMDB_IMAGE_BASE}${movie.backdropPath}` : null,
    releaseDate: movie.releaseDate,
    score: movie.score,
    language: movie.language,
  };
}

async function fillMovieBuffer() {
  if (movieCache.items.length >= MOVIE_BUFFER_MIN && movieCache.source === "tmdb") {
    return;
  }

  const auth = getTmdbAuth();

  if (!auth) {
    movieCache.source = "demo";
    movieCache.items = demoMovies.map(normalizeMovie);
    movieCache.ids = new Set(movieCache.items.map((movie) => movie.movieId));
    return;
  }

  while (movieCache.items.length < MOVIE_BUFFER_MIN) {
    try {
      const response = await axios.get(`${TMDB_API_BASE}/discover/movie`, {
        params: {
          language: "en-US",
          include_adult: false,
          include_video: false,
          sort_by: "popularity.desc",
          "vote_count.gte": 500,
          page: movieCache.nextPage,
          region: "US",
          ...auth.params,
        },
        headers: {
          accept: "application/json",
          ...auth.headers,
        },
      });

      const freshMovies = response.data.results.map(normalizeMovie).filter((movie) => {
        return movie.movieId && movie.posterPath && movie.overview && !movieCache.ids.has(movie.movieId);
      });

      freshMovies.forEach((movie) => {
        movieCache.items.push(movie);
        movieCache.ids.add(movie.movieId);
      });

      movieCache.nextPage += 1;
      movieCache.source = "tmdb";

      if (!response.data.results.length) {
        break;
      }
    } catch (error) {
      movieCache.source = "demo";
      movieCache.items = demoMovies.map(normalizeMovie);
      movieCache.ids = new Set(movieCache.items.map((movie) => movie.movieId));
      break;
    }
  }
}

async function getNextMovie(roomId, memberId) {
  await fillMovieBuffer();

  const [memberSwipes, watchlist] = await Promise.all([
    prisma.swipe.findMany({
      where: {
        roomId,
        memberId,
      },
      select: {
        movieId: true,
      },
    }),
    prisma.watchlistItem.findMany({
      where: {
        roomId,
      },
      select: {
        movieId: true,
      },
    }),
  ]);

  const excludedIds = new Set([
    ...memberSwipes.map((swipe) => swipe.movieId),
    ...watchlist.map((movie) => movie.movieId),
  ]);

  const nextMovie = movieCache.items.find((movie) => !excludedIds.has(movie.movieId));
  return nextMovie ? serializeMovie(nextMovie) : null;
}

async function serializeRoomState(code, memberId) {
  const room = await prisma.room.findUnique({
    where: {
      code,
    },
    include: {
      members: {
        where: {
          isActive: true,
        },
        orderBy: {
          joinedAt: "asc",
        },
      },
      watchlist: {
        orderBy: {
          matchedAt: "desc",
        },
      },
    },
  });

  if (!room) {
    return null;
  }

  const nextMovie = memberId ? await getNextMovie(room.id, Number(memberId)) : null;

  return {
    room: {
      id: room.id,
      code: room.code,
      name: room.name,
    },
    members: room.members,
    watchlist: room.watchlist.map(serializeMovie),
    nextMovie,
    movieFeedMode: movieCache.source,
  };
}

async function generateRoomCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

  while (true) {
    const code = Array.from({ length: ROOM_CODE_LENGTH }, () => {
      return alphabet[Math.floor(Math.random() * alphabet.length)];
    }).join("");

    const existing = await prisma.room.findUnique({
      where: {
        code,
      },
      select: {
        id: true,
      },
    });

    if (!existing) {
      return code;
    }
  }
}

function validateName(value, fieldName) {
  if (!value || !value.trim()) {
    throw new Error(`${fieldName} is required.`);
  }

  return value.trim().slice(0, 40);
}

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.post("/api/rooms", async (req, res) => {
  try {
    const roomName = validateName(req.body.roomName, "Room name");
    const memberName = validateName(req.body.memberName, "Your name");
    const code = await generateRoomCode();

    const result = await prisma.$transaction(async (tx) => {
      const room = await tx.room.create({
        data: {
          code,
          name: roomName,
        },
      });

      const member = await tx.member.create({
        data: {
          roomId: room.id,
          name: memberName,
        },
      });

      return { room, member };
    });

    const state = await serializeRoomState(result.room.code, result.member.id);
    res.status(201).json({
      ...state,
      member: result.member,
    });
  } catch (error) {
    res.status(400).json({ error: error.message || "Unable to create room." });
  }
});

app.post("/api/rooms/join", async (req, res) => {
  try {
    const code = validateName(req.body.code, "Room code").toUpperCase();
    const memberName = validateName(req.body.memberName, "Your name");

    const room = await prisma.room.findUnique({
      where: {
        code,
      },
    });

    if (!room) {
      return res.status(404).json({ error: "Room not found." });
    }

    const member = await prisma.member.create({
      data: {
        roomId: room.id,
        name: memberName,
      },
    });

    const state = await serializeRoomState(code, member.id);
    res.status(201).json({
      ...state,
      member,
    });
  } catch (error) {
    res.status(400).json({ error: error.message || "Unable to join room." });
  }
});

app.get("/api/rooms/:code/state", async (req, res) => {
  try {
    const state = await serializeRoomState(req.params.code.toUpperCase(), req.query.memberId);

    if (!state) {
      return res.status(404).json({ error: "Room not found." });
    }

    res.json(state);
  } catch (error) {
    res.status(500).json({ error: error.message || "Unable to load room." });
  }
});

app.post("/api/rooms/:code/swipes", async (req, res) => {
  try {
    const code = req.params.code.toUpperCase();
    const memberId = Number(req.body.memberId);
    const direction = req.body.direction;
    const movie = req.body.movie;

    if (!memberId) {
      return res.status(400).json({ error: "memberId is required." });
    }

    if (!["left", "right"].includes(direction)) {
      return res.status(400).json({ error: "direction must be left or right." });
    }

    if (!movie?.movieId || !movie?.title || !movie?.overview) {
      return res.status(400).json({ error: "movie payload is required." });
    }

    const room = await prisma.room.findUnique({
      where: { code },
      include: {
        members: {
          where: {
            isActive: true,
          },
        },
      },
    });

    if (!room) {
      return res.status(404).json({ error: "Room not found." });
    }

    const member = room.members.find((entry) => entry.id === memberId);

    if (!member) {
      return res.status(404).json({ error: "Member not found in this room." });
    }

    await prisma.swipe.upsert({
      where: {
        memberId_movieId: {
          memberId,
          movieId: movie.movieId,
        },
      },
      create: {
        roomId: room.id,
        memberId,
        movieId: movie.movieId,
        direction,
        title: movie.title,
        overview: movie.overview,
        posterPath: movie.posterPath,
        backdropPath: movie.backdropPath,
        releaseDate: movie.releaseDate,
        score: movie.score,
      },
      update: {
        direction,
        title: movie.title,
        overview: movie.overview,
        posterPath: movie.posterPath,
        backdropPath: movie.backdropPath,
        releaseDate: movie.releaseDate,
        score: movie.score,
      },
    });

    if (direction === "right") {
      const likes = await prisma.swipe.count({
        where: {
          roomId: room.id,
          movieId: movie.movieId,
          direction: "right",
          memberId: {
            in: room.members.map((entry) => entry.id),
          },
        },
      });

      if (likes === room.members.length) {
        await prisma.watchlistItem.upsert({
          where: {
            roomId_movieId: {
              roomId: room.id,
              movieId: movie.movieId,
            },
          },
          create: {
            roomId: room.id,
            movieId: movie.movieId,
            title: movie.title,
            overview: movie.overview,
            posterPath: movie.posterPath,
            backdropPath: movie.backdropPath,
            releaseDate: movie.releaseDate,
            score: movie.score,
          },
          update: {
            title: movie.title,
            overview: movie.overview,
            posterPath: movie.posterPath,
            backdropPath: movie.backdropPath,
            releaseDate: movie.releaseDate,
            score: movie.score,
          },
        });
      }
    }

    const state = await serializeRoomState(code, memberId);
    res.json(state);
  } catch (error) {
    res.status(500).json({ error: error.message || "Unable to save swipe." });
  }
});

app.post("/api/__via/telemetry", (req, res) => {
  const logDir = "/var/log/via";
  fs.mkdirSync(logDir, { recursive: true });
  const events = Array.isArray(req.body) ? req.body : [req.body];
  for (const event of events) {
    const line = JSON.stringify(event) + "\n";
    fs.appendFileSync(path.join(logDir, "telemetry.jsonl"), line);
    if (event.type === "error" || (event.type === "console" && event.level === "error")) {
      fs.appendFileSync(path.join(logDir, "errors.jsonl"), line);
    }
  }
  res.json({ ok: true });
});

app.use((err, req, res, next) => {
  if (err) {
    console.error(err);
    return res.status(500).json({ error: "Internal server error." });
  }

  next();
});

app.listen(PORT, () => console.log(`Express listening on :${PORT}`));
