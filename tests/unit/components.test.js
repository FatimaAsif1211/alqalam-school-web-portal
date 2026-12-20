import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import PasswordInput from "@/components/common/PasswordInput";
import SafeImage from "@/components/common/SafeImage";
import AdminLoginPage from "@/app/admin/login/page";
import ContactPage from "@/app/contact/page";
import { apiService } from "@/services/apiService";

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  usePathname: () => "/contact",
}));

jest.mock("@/services/apiService", () => ({
  apiService: {
    getAdminSession: jest.fn(() => null),
    verifyAdminSession: jest.fn(async () => ({ valid: false })),
    loginAdmin: jest.fn(),
    getPublicProfile: jest.fn(async () => ({
      name: "Al-Qalam Grammar School",
      campus: "Muhammadi Town, Arifwala Campus",
      phone: "0301-8459589",
      email: "info@alqalam.edu.pk",
      address: "Muhammadi Town, Arifwala",
      timings: "8:00 AM - 2:00 PM",
    })),
    submitContact: jest.fn(),
  },
}));

describe("Reusable UI Components & Forms", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("PasswordInput", () => {
    it("toggles visibility between password and text and renders inline errors", () => {
      render(
        <PasswordInput
          id="pwd-test"
          label="Password"
          value="secret123456"
          onChange={() => {}}
          error="Password too short"
        />
      );
      const input = screen.getByLabelText("Password");
      expect(input).toHaveAttribute("type", "password");
      expect(screen.getByText("Password too short")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Show password" }));
      expect(input).toHaveAttribute("type", "text");
    });
  });

  describe("SafeImage", () => {
    it("switches to fallbackSrc when primary image fails to load", () => {
      render(
        <SafeImage
          src="https://invalid.example.com/missing.jpg"
          fallbackSrc="/images/gallery-building.jpg"
          alt="School preview"
        />
      );
      const img = screen.getByAltText("School preview");
      expect(img).toHaveAttribute("src", "https://invalid.example.com/missing.jpg");
      fireEvent.error(img);
      expect(img).toHaveAttribute("src", "/images/gallery-building.jpg");
    });
  });

  describe("AdminLoginPage", () => {
    it("shows validation alert on empty submission", async () => {
      render(<AdminLoginPage />);
      fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));
      expect(await screen.findByRole("alert")).toHaveTextContent(
        "Please enter both administrator email and password."
      );
    });

    it("redirects to /admin on successful login", async () => {
      apiService.loginAdmin.mockResolvedValueOnce({ success: true });
      render(<AdminLoginPage />);

      fireEvent.change(screen.getByLabelText(/Administrator Email/i), {
        target: { value: "admin@alqalam.edu" },
      });
      fireEvent.change(screen.getByLabelText(/^Password$/i), {
        target: { value: "ValidPassword123" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/admin");
      });
    });

    it("displays email verification notice when mustChangePassword is true", async () => {
      apiService.loginAdmin.mockResolvedValueOnce({
        success: true,
        requiresPasswordSetup: true,
        message: "Initial password setup required.",
      });
      render(<AdminLoginPage />);

      fireEvent.change(screen.getByLabelText(/Administrator Email/i), {
        target: { value: "newadmin@alqalam.edu" },
      });
      fireEvent.change(screen.getByLabelText(/^Password$/i), {
        target: { value: "TempPass12345" },
      });
      fireEvent.click(screen.getByRole("button", { name: /Sign In to Dashboard/i }));

      expect(await screen.findByRole("status")).toHaveTextContent("Email Verification Required");
      expect(mockPush).not.toHaveBeenCalled();
    });
  });

  describe("ContactPage", () => {
    it("shows inline validation errors and preserves input when submission fails", async () => {
      apiService.submitContact.mockRejectedValueOnce(new Error("Service unavailable"));
      render(<ContactPage />);

      fireEvent.click(screen.getByRole("button", { name: /Send General Message/i }));
      expect(await screen.findByText(/Full name is required/i)).toBeInTheDocument();
      expect(screen.getByText(/A valid email address is required/i)).toBeInTheDocument();

      fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: "Ali Raza" } });
      fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "ali@example.com" } });
      fireEvent.change(screen.getByLabelText(/Your Message/i), {
        target: { value: "Inquiry about school timings." },
      });
      fireEvent.click(screen.getByRole("button", { name: /Send General Message/i }));

      expect(await screen.findByRole("alert")).toHaveTextContent("Service unavailable");
      expect(screen.getByLabelText(/Your Name/i)).toHaveValue("Ali Raza");
    });

    it("shows confirmation modal on successful submission", async () => {
      apiService.submitContact.mockResolvedValueOnce({ id: "msg-1" });
      render(<ContactPage />);

      fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: "Sana Tariq" } });
      fireEvent.change(screen.getByLabelText(/Email Address/i), { target: { value: "sana@example.com" } });
      fireEvent.change(screen.getByLabelText(/Your Message/i), {
        target: { value: "Requesting campus visit timing details." },
      });
      fireEvent.click(screen.getByRole("button", { name: /Send General Message/i }));

      expect(await screen.findByText("Message Sent Successfully!")).toBeInTheDocument();
    });
  });
});
