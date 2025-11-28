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
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto"
          onClick={handleClose}
        >
          <div 
            className="w-full max-w-md rounded-2xl overflow-hidden border-0 shadow-2xl bg-white my-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 opacity-80"></div>
              <div className="relative bg-white/90 backdrop-blur-lg max-h-[calc(100vh-4rem)] overflow-y-auto">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-100 sticky top-0 bg-white/95 backdrop-blur-lg z-10">
                  <h2 className="text-xl font-bold text-gray-800">Sign up</h2>
                  <button
                    onClick={handleClose}
                    className="rounded-full p-1.5 hover:bg-gray-100 transition-all duration-200"
                    aria-label="Close"
                  >
                    <X className="h-5 w-5 text-gray-500 hover:text-gray-700" />
                  </button>
                </div>
                <div className="px-6 py-5">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <h1 className="text-base font-semibold text-gray-800">Welcome to The Plotify</h1>
                    
                    <div className="space-y-1">
                      <Label htmlFor="name" className="text-sm font-medium">Name</Label>
                      <Input
                        placeholder="Enter your name"
                        id="name"
                        className="h-10"
                        {...register("name")}
                      />
                      {errors.name?.message && (
                        <span className="text-red-500 text-xs block">{errors.name.message}</span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                      <Input
                        type="email"
                        placeholder="Enter your email"
                        id="email"
                        className="h-10"
                        {...register("email")}
                      />
                      {errors.email?.message && (
                        <span className="text-red-500 text-xs block">{errors.email.message}</span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                      <Input
                        placeholder="Enter your password"
                        type="password"
                        id="password"
                        className="h-10"
                        {...register("password")}
                      />
                      {errors.password?.message && (
                        <span className="text-red-500 text-xs block">{errors.password.message}</span>
                      )}
                    </div>
                    
                    <div className="space-y-1">
                      <Label htmlFor="cpassword" className="text-sm font-medium">Confirm Password</Label>
                      <Input
                        placeholder="Confirm your password"
                        type="password"
                        id="cpassword"
                        className="h-10"
                        {...register("password_confirmation")}
                      />
                      {errors.password_confirmation?.message && (
                        <span className="text-red-500 text-xs block">{errors.password_confirmation.message}</span>
                      )}
                    </div>
                    
                    <Button 
                      className="w-full bg-brand h-10"
                      disabled={isLoading}
                      type="submit"
                    >
                      {isLoading ? "Signing up..." : "Continue"}
                    </Button>
                    
                    <div className="relative py-3">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-2 bg-white text-gray-500 font-medium">OR</span>
                      </div>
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