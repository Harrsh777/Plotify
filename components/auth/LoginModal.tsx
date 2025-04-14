"use client";
import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { X } from "lucide-react";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginType, loginSchema } from "@/validations/authSchema";
import { Button } from "../ui/button";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import SocialAuth from "./SocialAuth";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { motion } from "framer-motion";

export default function LoginModal() {
  const supabase = createClientComponentClient();
  const [open, setOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const router = useRouter();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<loginType>({
    resolver: yupResolver(loginSchema),
  });

  const onSubmit = async (payload: loginType) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: payload.email,
        password: payload.password,
      });

      if (error) {
        toast.error(error.message, { theme: "colored" });
      } else if (data.user) {
        setOpen(false);
        router.refresh();
        toast.success("Logged in successfully!", { theme: "colored" });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <ToastContainer position="top-center" autoClose={3000} />
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger asChild>
          <motion.li
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="mb-2 hover:bg-blue-500 rounded-md p-2 cursor-pointer transition-colors duration-200"
            onClick={() => setOpen(true)}
          >
            Login
          </motion.li>
        </AlertDialogTrigger>
        
        <AlertDialogContent className="max-w-md rounded-xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AlertDialogHeader>
              <div className="flex justify-between items-center pb-2 border-b">
                <AlertDialogTitle className="text-2xl font-bold text-gray-800">
                  Welcome back
                </AlertDialogTitle>
                <button
                  onClick={() => setOpen(false)}
                  className="rounded-full p-1 hover:bg-gray-100 transition-colors"
                  aria-label="Close"
                >
                  <X className="h-5 w-5 text-gray-500" />
                </button>
              </div>
              
              <AlertDialogDescription className="pt-4">
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div>
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                      Email address
                    </Label>
                    <Input
                      type="email"
                      placeholder="Enter your email"
                      id="email"
                      className="mt-1 py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                      {...register("email")}
                    />
                    {errors.email && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-1 text-sm text-red-500"
                      >
                        {errors.email.message}
                      </motion.p>
                    )}
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center">
                      <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                        Password
                      </Label>
                      <button
                        type="button"
                        className="text-xs text-brand hover:underline"
                        onClick={() => {/* Add forgot password functionality */}}
                      >
                        Forgot password?
                      </button>
                    </div>
                    <Input
                      placeholder="Enter your password"
                      type="password"
                      id="password"
                      className="mt-1 py-2 px-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand focus:border-transparent"
                      {...register("password")}
                    />
                    {errors.password && (
                      <motion.p 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-1 text-sm text-red-500"
                      >
                        {errors.password.message}
                      </motion.p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full py-2 px-4 bg-brand hover:bg-brand-dark text-white font-medium rounded-lg transition-colors duration-200 shadow-sm"
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center">
                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Signing in...
                      </span>
                    ) : (
                      "Continue"
                    )}
                  </Button>
                  
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-gray-300"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                      <span className="px-2 bg-white text-gray-500">or continue with</span>
                    </div>
                  </div>
                </form>
                
                <SocialAuth />
                
                <div className="mt-4 text-center text-sm text-gray-600">
                  Don't have an account?{" "}
                  <button
                    className="text-brand hover:underline font-medium"
                    onClick={() => {/* Add sign up navigation */}}
                  >
                    Sign up
                  </button>
                </div>
              </AlertDialogDescription>
            </AlertDialogHeader>
          </motion.div>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}