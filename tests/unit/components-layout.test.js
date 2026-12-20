import React from "react";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";
import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import QuickAccess from "@/components/home/QuickAccess";
import CallToAction from "@/components/home/CallToAction";
import { apiService } from "@/services/apiService";

let mockPathname = "/";
jest.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));

jest.mock("@/services/apiService", () => ({
  apiService: { getPublicProfile: jest.fn() },
}));

const profile = {
  name: "Al-Qalam Test School",
  tagline: "Learn. Lead.",
  campus: "Test Campus",
  introduction: "A school used only in tests.",
  address: "1 Test Road",
  email: "office@test.edu",
  phone: "0300-1111111",
  alternatePhone: "0300-2222222",
  timings: "8-2",
};

afterEach(() => jest.restoreAllMocks());

beforeEach(() => {
  jest.clearAllMocks();
  mockPathname = "/";
  apiService.getPublicProfile.mockResolvedValue(profile);
});

describe("Header", () => {
  it("renders all primary navigation links with correct hrefs", () => {
    render(<Header school={profile} />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    const expected = {
      Home: "/",
      "School Profile": "/school-profile",
      About: "/about",
      Academics: "/academics",
      Faculty: "/faculty",
      Admission: "/admissions",
      Announcements: "/announcements",
      Events: "/events",
      Gallery: "/gallery",
      Contact: "/contact",
    };
    for (const [label, href] of Object.entries(expected)) {
      expect(within(nav).getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
  });

  it("highlights only the link of the current route", () => {
    mockPathname = "/events";
    render(<Header school={profile} />);
    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("link", { name: "Events" })).toHaveClass("active");
    expect(within(nav).getByRole("link", { name: "Home" })).not.toHaveClass("active");
  });

  it("shows school name and tagline from props and does not call the API", () => {
    render(<Header school={profile} />);
    expect(screen.getByText(/Welcome to Al-Qalam Test School \| Learn\. Lead\./)).toBeInTheDocument();
    expect(apiService.getPublicProfile).not.toHaveBeenCalled();
  });

  it("loads the school profile from the API when none is passed", async () => {
    render(<Header />);
    expect(await screen.findByText(/Welcome to Al-Qalam Test School/)).toBeInTheDocument();
    expect(apiService.getPublicProfile).toHaveBeenCalledTimes(1);
  });

  it("falls back to default branding when the profile request fails", async () => {
    apiService.getPublicProfile.mockRejectedValueOnce(new Error("offline"));
    render(<Header />);
    await waitFor(() => expect(apiService.getPublicProfile).toHaveBeenCalled());
    expect(screen.getByText(/Welcome to Al-Qalam Grammar School/)).toBeInTheDocument();
  });

  it("opens and closes the mobile menu and toggles aria-expanded", () => {
    render(<Header school={profile} />);
    const toggle = screen.getByRole("button", { name: "Toggle navigation menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" });
    expect(within(mobileNav).getAllByRole("link")).toHaveLength(10);

    fireEvent.click(screen.getByRole("button", { name: "Close navigation menu" }));
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();
  });

  it("closes the mobile menu after choosing a link", () => {
    render(<Header school={profile} />);
    fireEvent.click(screen.getByRole("button", { name: "Toggle navigation menu" }));
    const mobileNav = screen.getByRole("navigation", { name: "Mobile navigation" });
    const galleryLink = within(mobileNav).getByRole("link", { name: "Gallery" });
    // jsdom cannot perform real navigation; stop the default action of the anchor.
    galleryLink.addEventListener("click", (e) => e.preventDefault());
    fireEvent.click(galleryLink);
    expect(screen.queryByRole("navigation", { name: "Mobile navigation" })).not.toBeInTheDocument();
  });

  it("search modal: quick topics fill the query and the link encodes it", () => {
    render(<Header school={profile} />);
    fireEvent.click(screen.getByRole("button", { name: "Search announcements and events" }));
    expect(screen.getByText("Search School Portal")).toBeInTheDocument();

    const input = screen.getByPlaceholderText(/Search announcements, events/);
    fireEvent.change(input, { target: { value: "sports & games" } });
    expect(screen.getByRole("link", { name: "Search Updates" })).toHaveAttribute(
      "href",
      "/news-events?search=sports%20%26%20games"
    );

    fireEvent.click(screen.getByRole("button", { name: "Exams" }));
    expect(input).toHaveValue("Exams");
  });

  it("search modal can be closed", () => {
    render(<Header school={profile} />);
    fireEvent.click(screen.getByRole("button", { name: "Search announcements and events" }));
    fireEvent.click(screen.getByRole("button", { name: "Close search" }));
    expect(screen.queryByText("Search School Portal")).not.toBeInTheDocument();
  });

  it("links to the administrator portal", () => {
    render(<Header school={profile} />);
    expect(screen.getByRole("link", { name: "Portal" })).toHaveAttribute("href", "/admin/login");
  });
});

describe("Footer", () => {
  it("renders school details from the supplied profile", () => {
    render(<Footer school={profile} />);
    expect(screen.getByText("Learn. Lead.")).toBeInTheDocument();
    expect(screen.getByText("A school used only in tests.")).toBeInTheDocument();
    expect(screen.getByText(/office@test\.edu/)).toBeInTheDocument();
    expect(screen.getByText(/0300-1111111/)).toBeInTheDocument();
    expect(screen.getByText(/0300-2222222/)).toBeInTheDocument();
  });

  it("uses default content when no profile is available", async () => {
    apiService.getPublicProfile.mockResolvedValueOnce(null);
    render(<Footer />);
    await waitFor(() => expect(apiService.getPublicProfile).toHaveBeenCalled());
    expect(screen.getByText(/info@alqalam\.edu/)).toBeInTheDocument();
    expect(screen.getByText(/Contact campus office/)).toBeInTheDocument();
  });

  it("fetches the profile when none is passed and survives API failure", async () => {
    apiService.getPublicProfile.mockRejectedValueOnce(new Error("offline"));
    render(<Footer />);
    await waitFor(() => expect(apiService.getPublicProfile).toHaveBeenCalledTimes(1));
    expect(screen.getByText(/Quick Links/)).toBeInTheDocument();
  });

  it("exposes legal pages and the admin portal link", () => {
    render(<Footer school={profile} />);
    expect(screen.getByRole("link", { name: /Privacy Policy/i })).toHaveAttribute("href", "/privacy-policy");
    expect(screen.getByRole("link", { name: /Terms/i })).toHaveAttribute("href", "/terms");
    expect(screen.getAllByRole("link", { name: /Admin Portal/i })[0]).toHaveAttribute("href", "/admin/login");
  });
});

describe("QuickAccess", () => {
  it("renders the seven shortcut tiles pointing to the right pages", () => {
    render(<QuickAccess />);
    const tiles = {
      "School Profile": "/school-profile",
      Academics: "/academics",
      Admissions: "/admissions",
      Announcements: "/announcements",
      Events: "/events",
      Gallery: "/gallery",
      "Contact Us": "/contact",
    };
    for (const [label, href] of Object.entries(tiles)) {
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    }
    expect(screen.getAllByRole("link")).toHaveLength(7);
  });
});

describe("CallToAction", () => {
  it("shows default school name and hides the phone when not provided", () => {
    render(<CallToAction />);
    expect(screen.getByText("Be a Part of Al-Qalam Grammar School")).toBeInTheDocument();
    expect(screen.queryByText(/Office Phone/)).not.toBeInTheDocument();
  });

  it("shows custom school, campus and phone", () => {
    render(<CallToAction school={profile} />);
    expect(screen.getByText("Be a Part of Al-Qalam Test School")).toBeInTheDocument();
    expect(screen.getByText(/Test Campus • Office Phone: 0300-1111111/)).toBeInTheDocument();
  });

  it("links to admissions and contact pages", () => {
    render(<CallToAction />);
    expect(screen.getByRole("link", { name: /Admission Info/ })).toHaveAttribute("href", "/admissions");
    expect(screen.getByRole("link", { name: /Contact Us/ })).toHaveAttribute("href", "/contact");
  });
});
