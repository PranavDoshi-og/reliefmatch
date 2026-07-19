import fs from "fs";
import path from "path";

const DATA_FILE = path.join(process.cwd(), "data.json");

function load() {
  if (!fs.existsSync(DATA_FILE)) {
    return { posts: [] };
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf-8"));
}

function save(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function getAllPosts() {
  return load().posts;
}

export function addPost(post) {
  const data = load();
  data.posts.push(post);
  save(data);
  return post;
}

export function getPostById(id) {
  return load().posts.find((p) => p.id === id);
}
