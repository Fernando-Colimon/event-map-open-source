"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function useAuth() {
  const router = useRouter();

  useEffect(() => {
    // Check localStorage first
    let token = localStorage.getItem("token");
    
    // Also check cookie
    if (!token) {
      const cookieToken = document.cookie
        .split(";")
        .find(c => c.trim().startsWith("token="));
      if (cookieToken) {
        token = cookieToken.split("=")[1];
      }
    }

    console.log("useAuth check — token:", token ? "FOUND" : "NOT FOUND");

    if (!token) {
      router.push("/login");
    }
  }, [router]);
}