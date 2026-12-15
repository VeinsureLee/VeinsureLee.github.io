import { mkdir, readFile, writeFile } from "node:fs/promises";
import { h } from "hastscript";
import { SKIP, visit } from "unist-util-visit";

const cacheDir = ".astro/github-cards";
// Astro processes Markdown during both content sync and page generation.
const repos = new Map();
const avatars = new Map();
const counts = new Intl.NumberFormat("en-US", {
	notation: "compact",
	maximumFractionDigits: 1,
});

async function fetchAvatar(id) {
	const response = await fetch(
		`https://avatars.githubusercontent.com/u/${id}?s=48`,
		{
			signal: AbortSignal.timeout(4000),
		},
	);
	const type = response.headers.get("content-type");
	if (!response.ok || !/^image\/(png|jpeg|webp)$/.test(type)) return null;
	const bytes = Buffer.from(await response.arrayBuffer());
	return `data:${type};base64,${bytes.toString("base64")}`;
}

async function loadCard(repo) {
	const file = `${cacheDir}/${encodeURIComponent(repo)}.json`;
	const cached = await readFile(file, "utf8")
		.then(JSON.parse)
		.catch(() => null);
	try {
		const headers = { Accept: "application/vnd.github+json" };
		if (process.env.GITHUB_TOKEN) {
			headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
		}
		const response = await fetch(`https://api.github.com/repos/${repo}`, {
			headers,
			signal: AbortSignal.timeout(8000),
		});
		if (!response.ok) throw new Error(`HTTP ${response.status}`);
		const data = await response.json();
		if (data.private) return null;
		if (
			!Number.isInteger(data.stargazers_count) ||
			!Number.isInteger(data.forks_count)
		) {
			throw new Error("Missing repository statistics");
		}
		const id = data.owner.id;
		if (!avatars.has(id)) {
			avatars.set(
				id,
				fetchAvatar(id).catch(() => null),
			);
		}
		const card = {
			description: data.description?.replace(/:[a-zA-Z0-9_]+:/g, "").trim(),
			stars: data.stargazers_count,
			forks: data.forks_count,
			license: data.license?.spdx_id,
			language: data.language,
			avatar: (await avatars.get(id)) ?? cached?.avatar,
		};
		await mkdir(cacheDir, { recursive: true })
			.then(() => writeFile(file, JSON.stringify(card)))
			.catch((error) =>
				console.warn(`[github-card] Cache write failed: ${error.message}`),
			);
		return card;
	} catch (error) {
		console.warn(
			`[github-card] ${repo}: ${error.message}. Using ${cached ? "cached data" : "repository link"}.`,
		);
		return cached;
	}
}

function renderCard(repo, card) {
	const [owner, name] = repo.split("/");
	const title = h("div.gc-titlebar", [
		h("div.gc-titlebar-left", [
			h("div.gc-owner", [
				card?.avatar
					? h("div.gc-avatar", {
							style: `background-image:url(${card.avatar})`,
						})
					: null,
				h("div.gc-user", owner),
			]),
			h("div.gc-divider", "/"),
			h("div.gc-repo", name),
		]),
		h("div.github-logo"),
	]);

	const children = [title];
	if (card) {
		children.push(
			h("div.gc-description", card.description || "Description not set"),
			h("div.gc-infobar", [
				h("div.gc-stars", counts.format(card.stars)),
				h("div.gc-forks", counts.format(card.forks)),
				h("div.gc-license", card.license || "no-license"),
				h("span.gc-language", card.language || ""),
			]),
		);
	}
	return h(
		"a.card-github.no-styling",
		{
			href: `https://github.com/${repo}`,
			target: "_blank",
			rel: "noopener",
		},
		children,
	);
}

export function rehypeGithubCards() {
	return async (tree) => {
		const pending = [];
		visit(tree, "element", (node, index, parent) => {
			if (node.tagName !== "github") return;
			const repo = node.properties.repo;
			if (
				node.children.length ||
				typeof repo !== "string" ||
				!/^[\w-]+\/[\w.-]+$/.test(repo) ||
				/\/\.{1,2}$/.test(repo)
			) {
				parent.children[index] = h(
					"div.hidden",
					"Invalid GitHub repository directive",
				);
				return SKIP;
			}
			if (!repos.has(repo)) repos.set(repo, loadCard(repo));
			pending.push(
				repos.get(repo).then((card) => {
					parent.children[index] = renderCard(repo, card);
				}),
			);
			return SKIP;
		});
		await Promise.all(pending);
	};
}
