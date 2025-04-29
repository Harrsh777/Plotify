"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { countries } from "@/config/countries";
import { Input } from "./ui/input";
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
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, ImagePlus, ArrowRight, ArrowLeft, Home, DollarSign, ImageIcon, ListChecks } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function AddHomeForm() {
  const supabase = createClientComponentClient();
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(false);
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  const [homeCategories, setHomeCategories] = useState<Array<string> | []>([]);
  const [description, setDescription] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(25);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    trigger,
    getValues,
  } = useForm<HomeSchemaType>({
    resolver: yupResolver(homeSchema),
  });

  const handleImage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setImages(files);
      setValue("images", files);
  
      const previews = files.map((file) => {
        const reader = new FileReader();
        return new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      });
  
      Promise.all(previews).then(setImagePreviews);
    }
  };
  

  useEffect(() => {
    setValue("categories", homeCategories);
    setValue("description", description);
  }, [homeCategories, description]);
  const submit = async (payload: HomeSchemaType) => {
    setLoading(true);
    try {
      const user = await supabase.auth.getUser();
      if (images.length === 0) {
        toast.error("Please upload at least one image", { theme: "colored" });
        setLoading(false);
        return;
      }
  
      const uploadedImagePaths: string[] = [];
  
      for (const img of images) {
        const uniquePath = Date.now() + "_" + generateRandomNumber() + "_" + img.name;
        const { data, error } = await supabase.storage
          .from(Env.KanpurRealty_BUCKET)
          .upload(uniquePath, img);
  
        if (error) {
          toast.error(error.message, { theme: "colored" });
          setLoading(false);
          return;
        }
  
        if (data?.path) {
          uploadedImagePaths.push(data.path);
        }
      }
  
      const { error: homeErr } = await supabase.from("homes").insert({
        user_id: user.data.user?.id,
        country: payload.country,
        state: payload.state,
        city: payload.city,
        title: payload.title,
        price: payload.price,
        description: payload.description,
        categories: homeCategories,
        images: uploadedImagePaths, // Save array
      });
  
      if (homeErr) {
        toast.error(homeErr.message, { theme: "colored" });
        setLoading(false);
        return;
      }
  
      toast.success("Property listed successfully!", { theme: "colored" });
      setTimeout(() => {
        router.push("/dashboard?success=Home added successfully!");
      }, 1500);
    } catch (error) {
      toast.error("An unexpected error occurred", { theme: "colored" });
      setLoading(false);
    }
  };
  

  const nextStep = async () => {
    let isValid = false;
    
    if (currentStep === 1) {
      isValid = await trigger(["title", "country", "state", "city"]);
    } else if (currentStep === 2) {
      isValid = await trigger(["price", "description"]);
    } else if (currentStep === 3) {
      isValid = images !== null;
      if (!isValid) toast.error("Please upload at least one image", { theme: "colored" });
    }

    if (isValid) {
      setCurrentStep(currentStep + 1);
      setProgress(progress + 25);
    }
  };

  const prevStep = () => {
    setCurrentStep(currentStep - 1);
    setProgress(progress - 25);
  };

  const StepIndicator = ({ step, current }: { step: number; current: number }) => {
    return (
      <div className={`flex items-center justify-center w-10 h-10 rounded-full ${current >= step ? "bg-brand text-white" : "bg-gray-100 text-gray-500"}`}>
        {step}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <ToastContainer position="top-center" autoClose={3000} />
      
      {/* Progress Bar */}
      <div className="mb-8">
        <Progress value={progress} className="h-2 bg-gray-200" />
        <div className="flex justify-between mt-4">
          <div className={`text-center ${currentStep >= 1 ? "text-brand font-medium" : "text-gray-500"}`}>
            <Home className="mx-auto mb-1" size={20} />
            <span>Basic Info</span>
          </div>
          <div className={`text-center ${currentStep >= 2 ? "text-brand font-medium" : "text-gray-500"}`}>
            <DollarSign className="mx-auto mb-1" size={20} />
            <span>Pricing</span>
          </div>
          <div className={`text-center ${currentStep >= 3 ? "text-brand font-medium" : "text-gray-500"}`}>
            <ImageIcon className="mx-auto mb-1" size={20} />
            <span>Images</span>
          </div>
          <div className={`text-center ${currentStep >= 4 ? "text-brand font-medium" : "text-gray-500"}`}>
            <ListChecks className="mx-auto mb-1" size={20} />
            <span>Features</span>
          </div>
        </div>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-brand">
            {currentStep === 1 && "Property Basic Information"}
            {currentStep === 2 && "Pricing & Description"}
            {currentStep === 3 && "Add Property Images"}
            {currentStep === 4 && "Select Property Features"}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Tell us about your property location and title"}
            {currentStep === 2 && "Set your price and describe your property"}
            {currentStep === 3 && "Upload high-quality images of your property"}
            {currentStep === 4 && "Select all the features your property offers"}
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(submit)}>
            {/* Step 1: Basic Information */}
            {currentStep === 1 && (
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">Property Title*</Label>
                  <Input
                    id="title"
                    placeholder="Beautiful 3-bedroom apartment in downtown"
                    className="focus-visible:ring-brand"
                    onChange={(e) => setValue("title", e.target.value)}
                  />
                  {errors?.title?.message && (
                    <p className="text-sm font-medium text-destructive">{errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="countries" className="text-sm font-medium">Country*</Label>
                    <Select 
                      onValueChange={(value) => setValue("country", value)}
                      defaultValue={getValues("country")}
                    >
                      <SelectTrigger className="focus-visible:ring-brand">
                        <SelectValue placeholder="Select country" />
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
                      <p className="text-sm font-medium text-destructive">{errors.country.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state" className="text-sm font-medium">State/Province*</Label>
                    <Input 
                      id="state" 
                      placeholder="California" 
                      {...register("state")} 
                      className="focus-visible:ring-brand"
                    />
                    {errors?.state?.message && (
                      <p className="text-sm font-medium text-destructive">{errors.state.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city" className="text-sm font-medium">City*</Label>
                    <Input 
                      id="city" 
                      placeholder="Los Angeles" 
                      {...register("city")} 
                      className="focus-visible:ring-brand"
                    />
                    {errors?.city?.message && (
                      <p className="text-sm font-medium text-destructive">{errors.city.message}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Pricing & Description */}
            {currentStep === 2 && (
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="price" className="text-sm font-medium">Price (USD)*</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500">$</span>
                    <Input
                      id="price"
                      type="number"
                      placeholder="250000"
                      className="pl-8 focus-visible:ring-brand"
                      {...register("price")}
                    />
                  </div>
                  {errors?.price?.message && (
                    <p className="text-sm font-medium text-destructive">{errors.price.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Property Description*</Label>
                  <ReactQuill
                    theme="snow"
                    value={description}
                    onChange={setDescription}
                    placeholder="Describe your property in detail..."
                    className="rounded-lg border border-input focus-within:ring-2 focus-within:ring-brand"
                    modules={{
                      toolbar: [
                        [{ 'header': [1, 2, false] }],
                        ['bold', 'italic', 'underline', 'strike'],
                        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                        ['link', 'image'],
                        ['clean']
                      ],
                    }}
                  />
                  {errors?.description?.message && (
                    <p className="text-sm font-medium text-destructive">{errors.description.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Image Upload */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Property Image*</Label>
                  <label
                    htmlFor="image"
                    className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
               {imagePreviews && imagePreviews.length > 0 && (
  <div className="grid grid-cols-2 gap-4 w-full h-full">
    {imagePreviews.map((imgSrc, index) => (
      <div key={index} className="relative w-full h-48">
        <img 
          src={imgSrc} 
          alt={`Preview ${index + 1}`} 
          className="h-full w-full object-cover rounded-lg"
        />
        <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
          <span className="text-white font-medium">Change Image</span>
        </div>
      </div>
    ))}
  </div>
)}

                    
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <ImagePlus className="w-12 h-12 mb-3 text-gray-400" />
                        <p className="text-lg text-gray-500">
                          <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-sm text-gray-500">PNG, JPG (MAX. 5MB)</p>
                      </div>
                 
              <Input
  type="file"
  accept="image/*"
  multiple
  onChange={handleImage}
/>

                  </label>
                  {errors?.images?.message && (
                    <p className="text-sm font-medium text-destructive">{errors.images.message}</p>
                  )}
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h4 className="font-medium text-blue-800 mb-2">Image Tips</h4>
                  <ul className="text-sm text-blue-700 list-disc pl-5 space-y-1">
                    <li>Use high-quality images (minimum 1200x800 pixels)</li>
                    <li>Show the main living areas and exterior</li>
                    <li>Use natural lighting when possible</li>
                    <li>Avoid using filters or heavy editing</li>
                  </ul>
                </div>
              </div>
            )}

            {/* Step 4: Features */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-sm font-medium">Property Features*</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-3">
                    {categories.map((item) => (
                      <div className="flex items-center space-x-2" key={item.name}>
                        <Checkbox
                          id={item.name}
                          checked={(homeCategories as string[]).includes(item.name)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setHomeCategories([...homeCategories, item.name]);
                            } else {
                              setHomeCategories(homeCategories.filter(cat => cat !== item.name));
                            }
                          }}
                          className="data-[state=checked]:bg-brand data-[state=checked]:border-brand"
                        />
                        <Label htmlFor={item.name} className="text-sm font-medium leading-none">
                          {item.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                  {errors?.categories?.message && (
                    <p className="text-sm font-medium text-destructive">{errors.categories.message}</p>
                  )}
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-medium text-green-800 mb-2">Almost Done!</h4>
                  <p className="text-sm text-green-700">
                    Review your information before submitting. You'll be able to edit these details later if needed.
                  </p>
                </div>
              </div>
            )}
          </form>
        </CardContent>

        <CardFooter className="flex justify-between">
          {currentStep > 1 ? (
            <Button 
              variant="outline" 
              onClick={prevStep}
              className="gap-1"
            >
              <ArrowLeft size={16} />
              Previous
            </Button>
          ) : (
            <div></div>
          )}

          {currentStep < 4 ? (
            <Button 
              onClick={nextStep}
              className="gap-1"
            >
              Next
              <ArrowRight size={16} />
            </Button>
          ) : (
            <Button 
              onClick={handleSubmit(submit)}
              className="gap-1 bg-green-600 hover:bg-green-700"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                "List My Property"
              )}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}