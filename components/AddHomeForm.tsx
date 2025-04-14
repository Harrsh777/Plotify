"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { countries } from "@/config/countries";
import { Input } from "@/components/ui/input";
import { categories } from "@/config/categories";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import Env from "@/config/Env";
import { generateRandomNumber } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { HomeSchemaType, homeSchema } from "@/validations/homeSchema";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { X, UploadCloud, CheckCircle2, Home, MapPin, DollarSign, Ruler, Image as ImageIcon, List, Check, ArrowRight, ArrowLeft } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AddHomeForm() {
  const supabase = createClientComponentClient();
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [images, setImages] = useState<File[]>([]);
  const [homeCategories, setHomeCategories] = useState<Array<string>>([]);
  const [description, setDescription] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("basic");
  const [isDragging, setIsDragging] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
  } = useForm<HomeSchemaType>({
    resolver: yupResolver(homeSchema),
  });

  const handleImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newImages = Array.from(files).filter(file => 
        file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
      );
      if (newImages.length !== files.length) {
        toast.warning("Some files were not images or were larger than 5MB", { theme: "colored" });
      }
      setImages((prev) => [...prev, ...newImages].slice(0, 10));
    }
  };

  const onDrop = (acceptedFiles: File[]) => {
    setIsDragging(false);
    const newImages = acceptedFiles.filter(file => 
      file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
    );
    if (newImages.length !== acceptedFiles.length) {
      toast.warning("Some files were not images or were larger than 5MB", { theme: "colored" });
    }
    setImages((prev) => [...prev, ...newImages].slice(0, 10));
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  useEffect(() => {
    setValue("categories", homeCategories);
    setValue("description", description);
    setValue("images", images);
  }, [homeCategories, description, images, setValue]);

  const submit = async (payload: HomeSchemaType) => {
    setLoading(true);
    setUploadProgress(0);
    const user = await supabase.auth.getUser();
    const imagePaths: string[] = [];
    
    try {
      // Upload images with progress tracking
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        const uniquePath = Date.now() + "_" + generateRandomNumber();
        const { data: imgData, error: imgErr } = await supabase.storage
          .from(Env.KanpurRealty_BUCKET)
          .upload(uniquePath, image, {
            cacheControl: '3600',
            upsert: false,
          });
        
        if (imgErr) throw imgErr;
        
        imagePaths.push(imgData?.path);
        setUploadProgress(Math.round(((i + 1) / images.length) * 100));
      }

      // Store home data
      const { error: homeErr } = await supabase.from("homes").insert({
        user_id: user.data.user?.id,
        country: payload.country,
        state: payload.state,
        city: payload.city,
        title: payload.title,
        price: payload.price,
        description: payload.description,
        categories: homeCategories,
        images: imagePaths,
      });
      
      if (homeErr) throw homeErr;
      
      toast.success("Home added successfully!", { theme: "colored" });
      setTimeout(() => {
        router.push("/dashboard?success=Home added successfully!");
      }, 1500);
    } catch (error: any) {
      toast.error(error.message || "An error occurred", { theme: "colored" });
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  const handleNext = async (section: string) => {
    // Validate current section before proceeding
    let isValid = true;
    if (activeSection === "basic") {
      isValid = await trigger(["title", "country", "state", "city"]);
    } else if (activeSection === "pricing") {
      isValid = await trigger(["price", "sqft"]);
    } else if (activeSection === "images") {
      isValid = images.length > 0;
      if (!isValid) toast.error("Please upload at least one image", { theme: "colored" });
    } else if (activeSection === "description") {
      isValid = description.trim().length > 0;
      if (!isValid) toast.error("Please add a description", { theme: "colored" });
    }

    if (isValid) {
      setActiveSection(section);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const sectionOrder = ["basic", "pricing", "images", "description", "amenities"];
  const currentSectionIndex = sectionOrder.indexOf(activeSection);
  const progressPercentage = ((currentSectionIndex + 1) / sectionOrder.length) * 100;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ToastContainer position="top-right" autoClose={3000} />
      
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            Step {currentSectionIndex + 1} of {sectionOrder.length}
          </span>
          <span className="text-sm font-medium text-blue-600">
            {Math.round(progressPercentage)}% Complete
          </span>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </div>
      
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation - Mobile */}
        <div className="md:hidden">
          <Select value={activeSection} onValueChange={setActiveSection}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select section" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basic">
                <div className="flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Basic Info
                </div>
              </SelectItem>
              <SelectItem value="pricing">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Pricing
                </div>
              </SelectItem>
              <SelectItem value="images">
                <div className="flex items-center gap-2">
                  <ImageIcon className="h-4 w-4" />
                  Images {images.length > 0 && <Badge className="ml-auto">{images.length}</Badge>}
                </div>
              </SelectItem>
              <SelectItem value="description">
                <div className="flex items-center gap-2">
                  <List className="h-4 w-4" />
                  Description
                </div>
              </SelectItem>
              <SelectItem value="amenities">
                <div className="flex items-center gap-2">
                  <Check className="h-4 w-4" />
                  Amenities {homeCategories.length > 0 && <Badge className="ml-auto">{homeCategories.length}</Badge>}
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sidebar Navigation - Desktop */}
        <div className="hidden md:block md:w-64 flex-shrink-0">
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-800">Listing Steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                { id: "basic", icon: Home, label: "Basic Info" },
                { id: "pricing", icon: DollarSign, label: "Pricing" },
                { id: "images", icon: ImageIcon, label: "Images", count: images.length },
                { id: "description", icon: List, label: "Description" },
                { id: "amenities", icon: Check, label: "Amenities", count: homeCategories.length },
              ].map((item) => (
                <motion.button
                  key={item.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${
                    activeSection === item.id ? "bg-blue-50 text-blue-600" : "hover:bg-gray-50"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </div>
                  {item.count && item.count > 0 && (
                    <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-100">
                      {item.count}
                    </Badge>
                  )}
                </motion.button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Main Form Content */}
        <div className="flex-1">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-gray-800">Create Your Listing</CardTitle>
              <CardDescription className="text-gray-600">
                {currentSectionIndex + 1 === sectionOrder.length 
                  ? "Finalize your listing" 
                  : `Step ${currentSectionIndex + 1}: ${activeSection.charAt(0).toUpperCase() + activeSection.slice(1)}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(submit)} className="space-y-8">
                <AnimatePresence mode="wait">
                  {/* Basic Information Section */}
                  {activeSection === "basic" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <Home className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">Basic Information</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                            Property Title*
                          </Label>
                          <Input
                            id="title"
                            placeholder="Beautiful 3-bedroom apartment"
                            className="w-full"
                            {...register("title")}
                          />
                          {errors?.title?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                            Country*
                          </Label>
                          <Select 
                            onValueChange={(value: string) => setValue("country", value)}
                            {...register("country")}
                          >
                            <SelectTrigger className="w-full">
                              <SelectValue placeholder="Select a country" />
                            </SelectTrigger>
                            <SelectContent>
                              {countries.map((item) => (
                                <SelectItem key={item.value} value={item.value}>
                                  {item.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {errors?.country?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.country.message}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-2">
                            State*
                          </Label>
                          <Input id="state" placeholder="California" {...register("state")} />
                          {errors?.state?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.state.message}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                            City*
                          </Label>
                          <Input id="city" placeholder="Los Angeles" {...register("city")} />
                          {errors?.city?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.city.message}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          onClick={() => handleNext("pricing")}
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                        >
                          Next: Pricing <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Pricing & Details Section */}
                  {activeSection === "pricing" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <DollarSign className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">Pricing & Details</h3>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                            Price ($)*
                          </Label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">$</span>
                            <Input
                              id="price"
                              type="number"
                              placeholder="250000"
                              className="pl-8 w-full"
                              {...register("price")}
                            />
                          </div>
                          {errors?.price?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                          )}
                        </div>
                        
                        <div>
                          <Label htmlFor="sqft" className="block text-sm font-medium text-gray-700 mb-2">
                            Square Feet*
                          </Label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-500">
                              <Ruler className="h-4 w-4" />
                            </span>
                            <Input
                              id="sqft"
                              type="number"
                              placeholder="1200"
                              className="pl-8 w-full"
                              {...register("sqft")}
                            />
                          </div>
                          {errors?.sqft?.message && (
                            <p className="mt-1 text-sm text-red-600">{errors.sqft.message}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex justify-between">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setActiveSection("basic")}
                          className="flex items-center gap-2"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleNext("images")}
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                        >
                          Next: Images <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Images Section */}
                  {activeSection === "images" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <ImageIcon className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">Property Images</h3>
                      </div>
                      
                      <div
                        onDragEnter={() => setIsDragging(true)}
                        onDragLeave={() => setIsDragging(false)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          onDrop(Array.from(e.dataTransfer.files));
                        }}
                      >
                        <Label htmlFor="images" className="block text-sm font-medium text-gray-700 mb-2">
                          Upload Images (Max 10)*
                        </Label>
                        <div className={`mt-1 flex justify-center px-6 pt-8 pb-8 border-2 border-dashed rounded-lg transition-all ${
                          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-gray-50 hover:bg-gray-100"
                        }`}>
                          <label htmlFor="images" className="text-center cursor-pointer w-full">
                            <div className="flex flex-col items-center">
                              <UploadCloud className={`h-10 w-10 mb-3 transition-colors ${
                                isDragging ? "text-blue-500" : "text-gray-400"
                              }`} />
                              <div className="flex flex-col items-center text-sm">
                                <span className={`font-medium ${
                                  isDragging ? "text-blue-600" : "text-blue-500"
                                }`}>
                                  {isDragging ? "Drop images here" : "Click to upload"}
                                </span>
                                <span className="mt-1 text-gray-600">or drag and drop</span>
                              </div>
                              <p className="mt-2 text-xs text-gray-500">PNG, JPG up to 5MB each</p>
                            </div>
                            <input
                              id="images"
                              type="file"
                              multiple
                              accept="image/*"
                              className="sr-only"
                              onChange={handleImages}
                              disabled={images.length >= 10}
                            />
                          </label>
                        </div>
                        {errors?.images?.message && (
                          <p className="mt-1 text-sm text-red-600">{errors.images.message}</p>
                        )}
                        
                        {/* Image Previews */}
                        {images.length > 0 && (
                          <div className="mt-6">
                            <Label className="block text-sm font-medium text-gray-700 mb-3">
                              Selected Images ({images.length}/10)
                            </Label>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                              {images.map((image, index) => (
                                <motion.div 
                                  key={index} 
                                  className="relative group"
                                  initial={{ opacity: 0, scale: 0.9 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{ duration: 0.2 }}
                                >
                                  <div className="aspect-square overflow-hidden rounded-lg border border-gray-200">
                                    <img
                                      src={URL.createObjectURL(image)}
                                      alt={`Preview ${index + 1}`}
                                      className="h-full w-full object-cover hover:scale-105 transition-transform"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                    onClick={() => removeImage(index)}
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                  {index === 0 && (
                                    <div className="absolute bottom-2 left-2 bg-white/90 text-xs font-medium px-2 py-0.5 rounded">
                                      Featured
                                    </div>
                                  )}
                                </motion.div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex justify-between">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setActiveSection("pricing")}
                          className="flex items-center gap-2"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleNext("description")}
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                        >
                          Next: Description <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Description Section */}
                  {activeSection === "description" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <List className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">Property Description</h3>
                      </div>
                      
                      <div>
                        <Label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                          Detailed Description*
                        </Label>
                        <ReactQuill
                          theme="snow"
                          value={description}
                          onChange={setDescription}
                          className="bg-white rounded-lg border border-gray-300"
                          placeholder="Describe your property in detail (features, neighborhood, amenities, etc.)..."
                          modules={{
                            toolbar: [
                              [{ 'header': [1, 2, false] }],
                              ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                              [{'list': 'ordered'}, {'list': 'bullet'}],
                              ['link', 'image'],
                              ['clean']
                            ]
                          }}
                        />
                        {errors?.description?.message && (
                          <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                        )}
                      </div>
                      
                      <div className="flex justify-between">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setActiveSection("images")}
                          className="flex items-center gap-2"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </Button>
                        <Button
                          type="button"
                          onClick={() => handleNext("amenities")}
                          className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                        >
                          Next: Amenities <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  )}
                  
                  {/* Amenities Section */}
                  {activeSection === "amenities" && (
                    <motion.div
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-6"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-full">
                          <Check className="h-5 w-5 text-blue-600" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800">Amenities & Features</h3>
                      </div>
                      
                      <div>
                        <Label className="block text-sm font-medium text-gray-700 mb-3">
                          Select all that apply
                        </Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                          {categories.map((item) => (
                            <motion.div 
                              key={item.name} 
                              whileHover={{ scale: 1.02 }}
                              className="flex items-center space-x-3 p-3 border rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                            >
                              <div className="flex items-center h-5">
                                <input
                                  type="checkbox"
                                  id={item.name}
                                  checked={homeCategories.includes(item.name)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setHomeCategories([...homeCategories, item.name]);
                                    } else {
                                      setHomeCategories(
                                        homeCategories.filter((cat) => cat !== item.name)
                                      );
                                    }
                                  }}
                                  value={item.name}
                                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                              </div>
                              <label htmlFor={item.name} className="text-sm text-gray-700">
                                {item.name}
                              </label>
                            </motion.div>
                          ))}
                        </div>
                        {errors?.categories?.message && (
                          <p className="mt-1 text-sm text-red-600">{errors.categories.message}</p>
                        )}
                      </div>
                      
                      {/* Upload Progress */}
                      {uploadProgress > 0 && uploadProgress < 100 && (
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm text-gray-600">
                            <span>Uploading images...</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <Progress value={uploadProgress} className="h-2 bg-gray-200">
                            <Progress className="h-2 bg-blue-600" style={{ width: `${uploadProgress}%` }} />
                          </Progress>
                        </div>
                      )}
                      
                      <div className="flex justify-between pt-4">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setActiveSection("description")}
                          className="flex items-center gap-2"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </Button>
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-700 hover:to-blue-600 shadow-md hover:shadow-lg text-white px-6 py-3 rounded-lg flex items-center gap-2 disabled:opacity-70"
                          disabled={loading}
                        >
                          {loading ? (
                            <>
                              <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                              </svg>
                              Processing...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-5 w-5" />
                              Submit Listing
                            </>
                          )}
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}