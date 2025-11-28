"use client";
import React from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { MenuIcon } from "lucide-react";
import SignupModal from "../auth/SignupModal";
import AuthModal from "../auth/LoginModal";
import SignOutBtn from "../auth/SignOutBtn";
import "react-toastify/dist/ReactToastify.css";
import Link from "next/link";
import { useSession } from "next-auth/react"; // <-- import this


export default function NavMenu() {
  const { data: session } = useSession(); // <-- use this hook
  
  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <MenuIcon className="cursor-pointer" />
        </PopoverTrigger>
        <PopoverContent className="mr-6 ">
          <ul>
            {session ? (
              <>
                <Link href="/dashboard">
                  <li className="hover:bg-gray-200 rounded-md p-2 cursor-pointer">
                    Dashboard
                  </li>
                </Link>
              
                <SignOutBtn />
              </>
            ) : (
              <>
                <AuthModal postLoginRedirect="/" />
                <SignupModal />
              </>
            )}
          </ul>
        </PopoverContent>
      </Popover>
    </>
  );
}
