"use client";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { countries } from "@/config/countries";
import { Input } from "./ui/input";
import { categories } from "@/config/categories";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useRouter } from "next/navigation";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { getCurrentUser } from "@/lib/auth";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { HomeSchemaType, homeSchema, CategoryType } from "@/validations/homeSchema";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter
} from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Loader2, ImagePlus, ArrowRight, ArrowLeft, Home, DollarSign, ImageIcon, ListChecks, X } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { nearbyFeatureOptions } from "@/config/nearbyFeatures";
import { AnimatePresence, motion } from "framer-motion";

// Use CategoryType from the schema validation
type CategoryName = CategoryType;

// Filter categories to exclude "Trending" which is not a valid property category
const validCategories = categories.filter(category => category.name !== 'Trending');

const featureDescriptionMap = nearbyFeatureOptions.reduce<Record<string, string>>(
  (acc, feature) => {
    acc[feature.value] = feature.description;
    return acc;
  },
  {}
);

const buildAutoDescription = (formValues: HomeSchemaType) => {
  const locationPhrase = `${formValues.title} located in ${formValues.city}, ${formValues.state} offers ${formValues.sqft} sqft of thoughtfully planned space.`;
  const features = Array.isArray(formValues.nearbyFeatures)
    ? (formValues.nearbyFeatures.filter(Boolean) as string[])
    : [];
  const featuresPhrase = features.length
    ? ` Highlights include ${features
        .map((feature) => featureDescriptionMap[feature] || feature)
        .join(", ")}.`
    : " Set within a well-connected neighbourhood that keeps daily conveniences close by.";
  const pricingPhrase = formValues.price
    ? ` Priced at ${formValues.price}, it is ideal for discerning buyers seeking a balanced lifestyle.`
    : "";

  return `${locationPhrase}${featuresPhrase}${pricingPhrase}`.replace(/\s+/g, " ").trim();
};

const stepLabels = ["Basic Info", "Pricing", "Images", "Amenities"];

const stepVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
};

export default function AddHomeForm() {
  const supabase = createClientComponentClient();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<{file: File, preview: string}[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [progress, setProgress] = useState(25);
  const sendConfirmationEmail = async (email: string, propertyTitle: string) => {
    try {
      const response = await fetch('/api/send-confirmation-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          propertyTitle
        }),
      });
  
      if (!response.ok) {
        throw new Error('Failed to send confirmation email');
      }
    } catch (error) {
      console.error('Email sending error:', error);
      // You can choose to show a toast here or silently fail
    }
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
    trigger,
    watch,
    setValue,
  } = useForm<HomeSchemaType>({
    resolver: yupResolver(homeSchema),
    defaultValues: {
      title: '',
      country: '',
      state: '',
      city: '',
      price: '',
      sqft: '',
      categories: [] as CategoryName[],
      images: [],
      nearbyFeatures: []
    }
  });

  const watchCategories = watch("categories");
  const watchNearbyFeatures = watch("nearbyFeatures") || [];
  const formSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (formSectionRef.current) {
      formSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [currentStep]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file)
      }));
      
      setImagePreviews(prev => [...prev, ...newFiles]);
      setValue("images", [...imagePreviews.map(img => img.file), ...newFiles.map(img => img.file)] as any);
    }
  };

  const removeImage = (index: number) => {
    URL.revokeObjectURL(imagePreviews[index].preview);
    const updatedPreviews = imagePreviews.filter((_, i) => i !== index);
    setImagePreviews(updatedPreviews);
    setValue("images", updatedPreviews.map(img => img.file) as any);
  };

  const submitProperty = async (data: HomeSchemaType) => {
    setLoading(true);
    try {
      // Verify user using custom auth
      const user = await getCurrentUser();
      if (!user) throw new Error("Authentication required");
      
      // Check if email exists
      if (!user.email) {
        throw new Error("User email not found. Please ensure your account has an email address.");
      }
  
      // Validate images
      if (imagePreviews.length === 0) throw new Error("At least one image required");
  
      // Upload images and get paths (not full URLs)
      const imagePaths = [];
      for (const { file } of imagePreviews) {
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}-${file.name}`;
        const { error: uploadError } = await supabase.storage
          .from('KanpurRealty')
          .upload(fileName, file);
  
        if (uploadError) throw uploadError;
        imagePaths.push(fileName);
      }
  
      const autoGeneratedDescription = buildAutoDescription(data);

      // Save property to pending table first
      const { error } = await supabase.from('pending_homes').insert({
        title: data.title,
        country: data.country,
        state: data.state,
        city: data.city,
        price: data.price,
        sqft: data.sqft,
        description: autoGeneratedDescription,
        categories: data.categories,
        images: imagePaths,
        status: 'pending',
        created_at: new Date().toISOString(),
        user_id: user.id
      });
  
      if (error) throw error;
  
      // Show success toast
      toast.success("Thank you for choosing Plotify! Your property has been sent to our professionals. Once verified, it will be uploaded.", {
        autoClose: 3000
      });
      
      // Send confirmation email - now we're sure user.email exists
      await sendConfirmationEmail(user.email, data.title);
      
      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push("/dashboard");
      }, 2000);
  
    } catch (error: any) {
      console.error("Submission error:", error);
      
      // Handle RLS policy errors specifically
      if (error.message && error.message.includes("row-level security policy")) {
        toast.error("Database security policy error. Please contact support or try again later.");
        console.error("RLS Policy Error:", error);
      } else {
        toast.error(error.message || "Submission failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const nextStep = async () => {
    let isValid = false;
    
    if (currentStep === 1) {
      isValid = await trigger(["title", "country", "state", "city"]);
    } else if (currentStep === 2) {
      isValid = await trigger(["price", "sqft"]);
    } else if (currentStep === 3) {
      isValid = imagePreviews.length > 0;
      if (!isValid) toast.error("Please upload at least one image");
    }

    if (isValid) {
      setCurrentStep(prev => prev + 1);
      setProgress(prev => prev + 25);
    }
  };

  const prevStep = () => {
    setCurrentStep(prev => prev - 1);
    setProgress(prev => prev - 25);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <ToastContainer position="top-center" autoClose={3000} />
      
      <div className="mb-8 space-y-3">
        <Progress value={progress} className="h-2" />
        <div className="flex justify-between mt-2 sm:mt-4">
          {[1, 2, 3, 4].map(step => (
            <div
              key={step}
              className={`flex flex-col items-center text-center ${currentStep >= step ? "text-brand" : "text-gray-400"}`}
            >
              {step === 1 && <Home className="mb-1 h-5 w-5 sm:h-6 sm:w-6" />}
              {step === 2 && <DollarSign className="mb-1 h-5 w-5 sm:h-6 sm:w-6" />}
              {step === 3 && <ImageIcon className="mb-1 h-5 w-5 sm:h-6 sm:w-6" />}
              {step === 4 && <ListChecks className="mb-1 h-5 w-5 sm:h-6 sm:w-6" />}
              <span className="text-xs font-medium sm:text-sm">
                {stepLabels[step - 1]}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-sm text-gray-600 sm:hidden">
          <span>Step {currentStep} of 4</span>
          <span>{stepLabels[currentStep - 1]}</span>
        </div>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <CardTitle className="text-2xl font-bold text-brand">
            {currentStep === 1 && "Property Details"}
            {currentStep === 2 && "Pricing & Nearby Highlights"}
            {currentStep === 3 && "Add Photos"}
            {currentStep === 4 && "Select Amenities"}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && "Tell us about your property"}
            {currentStep === 2 && "Set your price and let us draft the description"}
            {currentStep === 3 && "Upload high-quality photos"}
            {currentStep === 4 && "Select available amenities"}
          </CardDescription>
        </CardHeader>

        <CardContent ref={formSectionRef} className="p-4 sm:p-6">
          <form onSubmit={handleSubmit(submitProperty)} className="space-y-6">
            <AnimatePresence mode="wait">
              {currentStep === 1 && (
                <motion.div
                  key="step-1"
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                  className="grid gap-6"
                >
                <div className="space-y-2">
                  <Label>Property Title*</Label>
                  <Controller
                    name="title"
                    control={control}
                    render={({ field }) => (
                      <Input {...field} placeholder="Beautiful 3-bedroom apartment" />
                    )}
                  />
                  {errors.title && <p className="text-red-500 text-sm">{errors.title.message}</p>}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="space-y-2">
                    <Label>Country*</Label>
                    <Controller
                      name="country"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select country" />
                          </SelectTrigger>
                          <SelectContent>
                            {countries.map(country => (
                              <SelectItem key={country.value} value={country.value}>
                                {country.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    {errors.country && <p className="text-red-500 text-sm">{errors.country.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>State*</Label>
                    <Controller
                      name="state"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} placeholder="California" />
                      )}
                    />
                    {errors.state && <p className="text-red-500 text-sm">{errors.state.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>City*</Label>
                    <Controller
                      name="city"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} placeholder="Los Angeles" />
                      )}
                    />
                    {errors.city && <p className="text-red-500 text-sm">{errors.city.message}</p>}
                  </div>
                </div>
                </motion.div>
              )}

              {currentStep === 2 && (
                <motion.div
                  key="step-2"
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                  className="grid gap-6"
                >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label>Price (USD)*</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-2.5">$</span>
                      <Controller
                        name="price"
                        control={control}
                        render={({ field }) => (
                          <Input
                            {...field}
                            type="text"
                            className="pl-8"
                            placeholder="250000"
                          />
                        )}
                      />
                    </div>
                    {errors.price && <p className="text-red-500 text-sm">{errors.price.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label>Area (sqft)*</Label>
                    <Controller
                      name="sqft"
                      control={control}
                      render={({ field }) => (
                        <Input
                          {...field}
                          type="text"
                          placeholder="1500"
                        />
                      )}
                    />
                    {errors.sqft && <p className="text-red-500 text-sm">{errors.sqft.message}</p>}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <Label>Nearby Highlights (optional)</Label>
                    <p className="text-sm text-gray-500">
                      Pick all the surroundings that apply. We will craft a compelling description based on your selection.
                    </p>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {nearbyFeatureOptions.map((feature) => (
                      <div
                        key={feature.value}
                        className="flex items-start space-x-3 rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-blue-500 hover:shadow transition-colors bg-white/80"
                      >
                        <Checkbox
                          id={feature.value}
                          checked={watchNearbyFeatures.includes(feature.value)}
                          onCheckedChange={(checked) => {
                            const isChecked = checked === true;
                            const current = watchNearbyFeatures || [];
                            const updated = isChecked
                              ? [...current, feature.value]
                              : current.filter((value) => value !== feature.value);
                            setValue("nearbyFeatures", updated);
                          }}
                        />
                        <div>
                          <Label htmlFor={feature.value} className="font-medium text-sm">
                            {feature.label}
                          </Label>
                          <p className="text-xs text-gray-500 leading-relaxed">
                            {feature.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                </motion.div>
              )}

              {currentStep === 3 && (
                <motion.div
                  key="step-3"
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                <div className="space-y-2">
                  <Label>Property Photos*</Label>
                  <div className="border-2 border-dashed rounded-lg p-6 text-center">
                    <label className="cursor-pointer">
                      <ImagePlus className="mx-auto h-12 w-12 text-gray-400" />
                      <p className="mt-2 font-medium">Click to upload or drag and drop</p>
                      <p className="text-sm text-gray-500">PNG, JPG (MAX. 5MB each)</p>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {errors.images && <p className="text-red-500 text-sm">At least one image is required</p>}
                </div>

                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
                    {imagePreviews.map(({ preview }, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          className="h-40 w-full object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                </motion.div>
              )}

              {currentStep === 4 && (
                <motion.div
                  key="step-4"
                  variants={stepVariants}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                <div className="space-y-2">
                  <Label>Property Features</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {validCategories.map(category => (
                      <div key={category.name} className="flex items-center space-x-2">
                        <Checkbox
                          id={category.name}
                          checked={watchCategories?.includes(category.name as CategoryName)}
                          onCheckedChange={(checked) => {
                            const current = watchCategories || [];
                            setValue(
                              "categories",
                              checked
                                ? [...current, category.name as CategoryName]
                                : current.filter(c => c !== category.name)
                            );
                          }}
                        />
                        <Label htmlFor={category.name}>{category.name}</Label>
                      </div>
                    ))}
                  </div>
                </div>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {currentStep > 1 ? (
            <Button variant="outline" onClick={prevStep} className="w-full sm:w-auto">
              <ArrowLeft className="mr-2 h-4 w-4" /> Previous
            </Button>
          ) : (
            <div className="w-full sm:w-auto" />
          )}

          {currentStep < 4 ? (
            <Button onClick={nextStep} className="w-full sm:w-auto">
              Next <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          ) : (
            <Button
              type="submit"
              onClick={handleSubmit(submitProperty)}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 sm:w-auto"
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