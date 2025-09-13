"use client";
import React, { useState } from "react";
import { X } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { RegisterType, registerSchema } from "@/validations/authSchema";
import { Button } from "../ui/button";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import SocialAuth from "./SocialAuth";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function SignupModal() {
  const supabase = createClientComponentClient();
  const [open, setOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RegisterType>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (payload: RegisterType) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: {
          data: {
            name: payload.name,
          },
        },
      });

      if (error) {
        toast.error(error.message, { theme: "colored" });
      } else if (data.user) {
        await supabase.auth.signInWithPassword({
          email: payload.email,
          password: payload.password,
        });
        setOpen(false);
        reset();
        router.refresh();
        toast.success("Logged in successfully!", { theme: "colored" });
      }
    } catch (error: any) {
      toast.error(error.message || "Registration failed", { theme: "colored" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setOpen(false);
    reset();
  };

  return (
    <>
      <ToastContainer />
      <li
        className="mb-2 hover:bg-gray-200 rounded-md p-2 cursor-pointer"
        onClick={() => setOpen(true)}
      >
        Sign up
      </li>
      
      {/* Custom Modal */}
      {open && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={handleClose}
        >
          <div 
            className="w-full max-w-md rounded-2xl overflow-hidden p-0 border-0 shadow-2xl bg-white mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-80"></div>
              <div className="relative bg-white/90 backdrop-blur-lg">
                <div className="flex justify-between items-center p-6 border-b border-gray-100">
                  <h2 className="text-2xl font-bold text-gray-800">Sign up</h2>
                  <button
                    onClick={handleClose}
                    className="rounded-full p-2 hover:bg-gray-100 transition-all duration-200"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                  </button>
                </div>
                <div className="p-6">
                  <form onSubmit={handleSubmit(onSubmit)}>
                    <h1 className="text-lg font-bold mb-5">Welcome to The Plotify</h1>
                    <div className="mt-5">
                      <Label htmlFor="name">Name</Label>
                      <Input
                        placeholder="Enter your name"
                        id="name"
                        {...register("name")}
                      />
                      <span className="text-red-400">{errors.name?.message}</span>
                    </div>
                    <div className="mt-5">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        id="email"
                        {...register("email")}
                      />
                      <span className="text-red-400">
                        {errors.email?.message}
                      </span>
                    </div>
                    <div className="mt-5">
                      <Label htmlFor="password">Password</Label>
                      <Input
                        placeholder="Enter your password"
                        type="password"
                        id="password"
                        {...register("password")}
                      />
                      <span className="text-red-400">
                        {errors.password?.message}
                      </span>
                    </div>
                    <div className="mt-5">
                      <Label htmlFor="cpassword">Confirm Password</Label>
                      <Input
                        placeholder="Confirm your password"
                        type="password"
                        id="cpassword"
                        {...register("password_confirmation")}
                      />
                      <span className="text-red-400">
                        {errors.password_confirmation?.message}
                      </span>
                    </div>
                    <div className="mt-5">
                      <Button 
                        className="w-full bg-brand"
                        disabled={isLoading}
                        type="submit"
                      >
                        {isLoading ? "Signing up..." : "Continue"}
                      </Button>
                    </div>
                    <div className="text-center py-2 text-lg font-bold text-black">
                      -- OR --
                    </div>
                  </form>
                  <SocialAuth />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}