"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";

import { useAuth } from "@/context/AuthContext";
import Checkbox from "@/components/form/input/Checkbox";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import { EyeCloseIcon, EyeIcon } from "@/icons";
import { AuthService } from "@/services/auth.service";

// Helper function to decode JWT token
const decodeJWT = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
};

export default function SignInForm() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    setLoading(true);

    try {
      const res = await AuthService.login({
        usernameOrEmail: email,
        password,
      });

      // ✅ CORRECT: backend response is nested
      const { data: responseData } = res.data;

      // ✅ DECODE JWT token to get user role
      const decodedToken = decodeJWT(responseData.token);
      
      console.log("Decoded JWT token:", decodedToken);
      
      // Extract role from JWT token claims
      const userRole = decodedToken?.role || 
                      decodedToken?.['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 
                      "user";
      
      // Extract permissions from JWT token
      const userPermissions = decodedToken?.Permission || decodedToken?.permissions || [];
      
      // ✅ Create the user object with correct role information
      const userData = {
        id: decodedToken?.sub || responseData.user?.id || "",
        role: userRole.toLowerCase(), // Ensure lowercase for consistency
        email: decodedToken?.email || responseData.user?.email || email,
        name: decodedToken?.name || responseData.user?.name || email.split('@')[0] || 'User',
        token: responseData.token,
        permissions: userPermissions
      };

      console.log("✅ User data with correct role:", userData);
      console.log("✅ Extracted role from JWT:", userRole);

      // ✅ Save tokens
      localStorage.setItem("access_token", responseData.token);
      localStorage.setItem("refresh_token", responseData.refreshToken);
      localStorage.setItem(
        "refresh_token_expiry",
        responseData.refreshTokenExpiryDate
      );

      // ✅ Call the login function from AuthContext to save user object
      login(userData); // This will save to localStorage and update context

      // ✅ Cookie for proxy / route protection
      document.cookie = `access_token=${responseData.token}; path=/; max-age=86400`;

      // Optional remember-me flag
      localStorage.setItem("remember_me", String(rememberMe));

      toast.success("Login successful");

      router.push("/");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        toast.error(
          err.response?.data?.message || "Invalid email or password"
        );
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center lg:w-1/2 w-full px-6">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <h1 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white">
            Sign In
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter your email and password to sign in
          </p>
        </div>

        {/* Form */}
        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Email */}
          <div>
            <Label>
              Email <span className="text-error-500">*</span>
            </Label>
            <Input
              type="email"
              placeholder="info@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div>
            <Label>
              Password <span className="text-error-500">*</span>
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                className="pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <span
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? (
                  <EyeIcon className="fill-gray-500 dark:fill-gray-400" />
                ) : (
                  <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400" />
                )}
              </span>
            </div>
          </div>

          {/* Options */}
          <div className="flex items-center justify-between text-sm">
            <Checkbox
              id="rememberMe"
              label="Keep me logged in"
              checked={rememberMe}
              onChange={(checked) => setRememberMe(checked)}
            />

            <Link
              href="/reset-password"
              className="text-brand-500 hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {/* Button */}
          <Button className="w-full" size="sm" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-sm text-gray-700 dark:text-gray-400">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-brand-500 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}