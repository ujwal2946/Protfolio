// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React from "react";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Navbar } from "@/components/Navbar";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { PORTFOLIO_CONFIG, PROJECTS, PROJECT_CATEGORIES } from "@/data/portfolio";

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); },
  });
  Object.defineProperty(HTMLDialogElement.prototype, "close", {
    configurable: true,
    value: function (this: HTMLDialogElement) { this.removeAttribute("open"); },
  });
  vi.stubGlobal("matchMedia", vi.fn((query: string) => ({
    matches: false,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Portfolio navigation and content", () => {
  it("switches between light and dark themes and remembers the selection", () => {
    window.localStorage.clear();
    render(<Navbar />);
    const themeButton = screen.getByRole("button", { name: /switch to light theme/i });
    fireEvent.click(themeButton);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(window.localStorage.getItem("portfolio-theme")).toBe("light");
    fireEvent.click(screen.getByRole("button", { name: /switch to dark theme/i }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(window.localStorage.getItem("portfolio-theme")).toBe("dark");
  });

  it("opens the mobile menu, returns focus on Escape, and closes on navigation", () => {
    render(<Navbar />);
    const toggle = screen.getByRole("button", { name: /open navigation menu/i });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    const menu = screen.getByRole("navigation", { name: "Mobile navigation" });
    within(menu).getByRole("link", { name: "About" }).focus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(toggle);
    fireEvent.click(toggle);
    fireEvent.click(within(screen.getByRole("navigation", { name: "Mobile navigation" })).getByRole("link", { name: "Projects" }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("preserves exact social URLs and the actual resume download configuration", () => {
    render(<><Navbar /><Footer /></>);
    for (const [name, url] of [["github", PORTFOLIO_CONFIG.githubUrl], ["linkedin", PORTFOLIO_CONFIG.linkedinUrl]]) {
      for (const link of screen.getAllByRole("link", { name: new RegExp(name, "i") })) {
        expect(link.getAttribute("href")).toBe(url);
        expect(link.getAttribute("target")).toBe("_blank");
        expect(link.getAttribute("rel")).toContain("noopener");
      }
    }
    for (const link of screen.getAllByRole("link", { name: /resume/i })) {
      expect(link.getAttribute("href")).toBe(PORTFOLIO_CONFIG.resume.downloadPath);
      expect(link.getAttribute("download")).toBe(PORTFOLIO_CONFIG.resume.downloadFilename);
    }
  });

  it.each(PROJECT_CATEGORIES)("filters %s projects without losing descriptions", (category) => {
    render(<ProjectsSection />);
    const button = screen.getByRole("button", { name: category });
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    const expected = PROJECTS.filter((project) => category === "All" || project.category === category);
    const articles = screen.getAllByRole("article");
    expect(articles).toHaveLength(expected.length);
    for (const [index, project] of expected.entries()) {
      expect(within(articles[index]).getByRole("heading", { name: project.title })).toBeTruthy();
      expect(within(articles[index]).getByText(project.description)).toBeTruthy();
    }
    fireEvent.click(screen.getByRole("button", { name: "All" }));
    expect(screen.getAllByRole("article")).toHaveLength(PROJECTS.length);
  });

  it("searches names, descriptions, and technologies with case-insensitive terms", () => {
    render(<ProjectsSection />);
    const search = screen.getByRole("searchbox", { name: "Search projects" });
    for (const [query, title] of [
      ["  SMART pg  ", "Smart PG Finder"],
      ["business-intelligence", "Olist E-Commerce Analytics"],
      ["MAMMOTH react", "Resume to Portfolio"],
    ]) {
      fireEvent.change(search, { target: { value: query } });
      expect(screen.getAllByRole("article")).toHaveLength(1);
      expect(screen.getByRole("heading", { name: title })).toBeTruthy();
      expect(screen.getByRole("status").textContent).toBe(`1 of ${PROJECTS.length} projects`);
    }
  });

  it("combines search with category and resets the empty state", () => {
    render(<ProjectsSection />);
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "Django" } });
    fireEvent.click(screen.getByRole("button", { name: "Games" }));
    expect(screen.queryAllByRole("article")).toHaveLength(0);
    expect(screen.getByText("No projects match your search.")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe(`0 of ${PROJECTS.length} projects`);
    fireEvent.click(screen.getByRole("button", { name: "Reset Filters" }));
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getAllByRole("article")).toHaveLength(PROJECTS.length);
  });

  it("opens a featured case study without clearing filters and restores focus on close", () => {
    render(<ProjectsSection />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "missing-project" } });
    const trigger = screen.getByRole("button", { name: /Forge Agent/ });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Forge Agent" });
    expect(document.activeElement).toBe(within(dialog).getByRole("heading", { name: "Forge Agent" }));
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(within(dialog).getByRole("button", { name: "Close project details" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(document.body.style.overflow).toBe("");
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("missing-project");
    expect(screen.queryAllByRole("article")).toHaveLength(0);
  });

  it("keeps project IDs and repository URLs unique", () => {
    expect(new Set(PROJECTS.map(project => project.id)).size).toBe(PROJECTS.length);
    const repositoryUrls = PROJECTS.flatMap(project => project.githubUrl ? [project.githubUrl] : []);
    expect(new Set(repositoryUrls).size).toBe(repositoryUrls.length);
  });

  it.each(PROJECTS)("opens $title with its image, evidence, and repository", (project) => {
      render(<ProjectsSection />);
      const article = document.getElementById(`project-${project.id}`)!;
      expect(project.image?.src).toBeTruthy();
      expect(within(article).getByRole("img").getAttribute("src")).toBe(project.image?.src);
      fireEvent.click(within(article).getByRole("button", { name: `Project details for ${project.title}` }));
      const details = screen.getByRole("dialog", { name: project.title });
      expect(details.textContent).toContain(project.purpose);
      for (const feature of project.features) expect(details.textContent).toContain(feature);
      expect(project.evidence.length).toBeGreaterThan(0);
      for (const source of project.evidence.filter(source => source.url)) {
        expect(Array.from(details.querySelectorAll("a")).some(link => link.href === source.url)).toBe(true);
      }
      if (project.githubUrl) {
        expect(within(article).getByRole("link", { name: /^Repository/ }).getAttribute("href")).toBe(project.githubUrl);
      }
      fireEvent.click(within(details).getByRole("button", { name: "Close project details" }));
  });

  it("opens the matching project from images and titles and supports cancel and backdrop dismissal", () => {
    render(<ProjectsSection />);
    const project = PROJECTS.find(project => project.id === "smart-pg-finder")!;
    const article = document.getElementById(`project-${project.id}`)!;
    fireEvent.click(within(article).getByRole("button", { name: `View ${project.title} details` }));
    fireEvent(screen.getByRole("dialog", { name: project.title }), new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).toBeNull();
    fireEvent.click(within(article).getByRole("button", { name: project.title }));
    const dialog = screen.getByRole("dialog", { name: project.title });
    const close = within(dialog).getByRole("button", { name: "Close project details" });
    const links = within(dialog).getAllByRole("link");
    const lastLink = links[links.length - 1];
    close.focus();
    fireEvent.keyDown(close, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(lastLink);
    fireEvent.keyDown(lastLink, { key: "Tab" });
    expect(document.activeElement).toBe(close);
    fireEvent.click(within(dialog).getByRole("heading", { name: project.title }));
    expect(screen.getByRole("dialog", { name: project.title })).toBeTruthy();
    fireEvent.click(dialog);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

function fillContactForm() {
  const name = screen.getByLabelText(/name/i) as HTMLInputElement;
  const email = screen.getByLabelText(/email/i) as HTMLInputElement;
  const message = screen.getByLabelText(/message/i) as HTMLTextAreaElement;
  fireEvent.change(name, { target: { value: "Rohan Mehta" } });
  fireEvent.change(email, { target: { value: "rohan@example.com" } });
  fireEvent.change(message, { target: { value: "Would love to collaborate on a Python AI agent project." } });
  return { name, email, message, form: message.closest("form") as HTMLFormElement };
}

describe("Contact form integration", () => {
  it("submits autofilled values even when the browser did not dispatch change events", async () => {
    const send = vi.fn().mockResolvedValue(new Response(JSON.stringify({ ok: true, message: "Accepted." })));
    vi.stubGlobal("fetch", send);
    render(<ContactSection />);
    const name = screen.getByLabelText("Name") as HTMLInputElement;
    const email = screen.getByLabelText("Email") as HTMLInputElement;
    name.value = "Alex Rivera";
    email.value = "alex@example.com";
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "A project collaboration inquiry." } });
    const form = name.form!;
    expect(form.elements.namedItem("website")).toBeNull();
    const trap = form.elements.namedItem("extraCopy") as HTMLInputElement;
    expect(trap.type).toBe("checkbox");
    expect(trap.closest("[hidden]")).toBeTruthy();
    fireEvent.submit(form);
    await screen.findByText("Accepted.");
    expect(JSON.parse(send.mock.calls[0][1].body)).toMatchObject({
      name: "Alex Rivera", email: "alex@example.com", extraCopy: false,
    });
  });

  it("shows the sending state and prevents duplicate requests while delivery is pending", async () => {
    let respond!: (response: Response) => void;
    const fetchMock = vi.fn(() => new Promise<Response>((resolve) => { respond = resolve; }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactSection />);
    const fields = fillContactForm();
    fireEvent.submit(fields.form);
    expect(screen.getByRole("button", { name: /sending/i }).hasAttribute("disabled")).toBe(true);
    fireEvent.submit(fields.form);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => respond(new Response(JSON.stringify({ ok: false, message: "Please try again." }), { status: 502 })));
    expect(screen.getByRole("button", { name: /send message/i }).hasAttribute("disabled")).toBe(false);
    expect(fields.message.value).toBe("Would love to collaborate on a Python AI agent project.");
  });

  it("preserves all entered text after server failure and resets only on confirmed success", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: false, code: "EMAIL_UNAVAILABLE", message: "Contact email delivery is currently unavailable." }), { status: 503 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, code: "SENT", message: "Inquiry accepted by email provider." }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactSection />);
    const fields = fillContactForm();
    fireEvent.submit(fields.form);
    await screen.findByText(/currently unavailable/i);
    expect(fields.name.value).toBe("Rohan Mehta");
    expect(fields.email.value).toBe("rohan@example.com");
    expect(fields.message.value).toBe("Would love to collaborate on a Python AI agent project.");
    expect(fetchMock).toHaveBeenCalledWith("/api/contact", expect.objectContaining({ method: "POST", headers: { "Content-Type": "application/json" } }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ name: "Rohan Mehta", email: "rohan@example.com", message: fields.message.value });
    fireEvent.submit(fields.form);
    await screen.findByText(/Inquiry accepted by email provider/i);
    expect(fields.name.value).toBe("");
    expect(fields.email.value).toBe("");
    expect(fields.message.value).toBe("");
  });

  it("keeps text after a network error and does not claim success", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Network unavailable")));
    render(<ContactSection />);
    const fields = fillContactForm();
    fireEvent.submit(fields.form);
    await screen.findByText(/network error/i);
    expect(fields.message.value).toBe("Would love to collaborate on a Python AI agent project.");
    expect(screen.getByRole("button", { name: /send message/i }).hasAttribute("disabled")).toBe(false);
  });

  it("shows linked validation feedback and does not send invalid input", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<ContactSection />);
    const message = screen.getByLabelText(/message/i) as HTMLTextAreaElement;
    fireEvent.submit(message.closest("form") as HTMLFormElement);
    expect(fetchMock).not.toHaveBeenCalled();
    for (const label of [/name/i, /email/i, /message/i]) {
      const field = screen.getByLabelText(label);
      expect(field.getAttribute("aria-invalid")).toBe("true");
      const descriptions = (field.getAttribute("aria-describedby") ?? "").split(/\s+/);
      expect(descriptions.some((id) => id.endsWith("-error"))).toBe(true);
      for (const id of descriptions) expect(document.getElementById(id)).not.toBeNull();
    }
  });
});
