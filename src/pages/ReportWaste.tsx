import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { MapPin, Camera, Upload, AlertTriangle, CheckCircle, Award, Clock, Zap, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useAppState,
  submitReport,
  getReportsThisMonth,
  getMonthlyTokens,
  timeAgo,
  type Severity,
} from "@/lib/store";

const WASTE_TYPE_OPTIONS = [
  { value: "plastic", label: "Garbage Dump" },
  { value: "organic", label: "Garbage Vehicle Not Arrived" },
  { value: "electronic", label: "Burning of Garbage in Open Space" },
  { value: "metal", label: "Sweeping Not Done" },
  { value: "glass", label: "Dustbins Not Cleaned" },
  { value: "hazardous", label: "Overflow of Sewage or Storm Water" },
  { value: "construction", label: "Stagnant Water on Road/Open Area" },
  { value: "mixed", label: "Blockage in Public Toilet" },
  { value: "other", label: "Unclean Public Toilets" },
];

const severityLabel: Record<Severity, string> = {
  low: "Low severity",
  medium: "Medium severity",
  high: "High severity",
  critical: "Critical severity",
};

const ReportWaste = () => {
  const state = useAppState();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [location, setLocation] = useState("");
  const [wasteType, setWasteType] = useState("");
  const [severity, setSeverity] = useState<Severity | "">("");
  const [description, setDescription] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const { toast } = useToast();

  const reportsThisMonth = getReportsThisMonth(state);
  const tokensEarnedThisMonth = getMonthlyTokens(state);
  const recentReports = [...state.reports].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !wasteType || !severity) return;
    setIsSubmitting(true);

    // Small simulated delay so the submit state feels real.
    await new Promise((resolve) => setTimeout(resolve, 900));

    const { tokensEarned } = submitReport({
      location,
      type: wasteType,
      severity,
      description,
      hasPhoto: photos.length > 0,
    });

    toast({
      title: "Report submitted successfully!",
      description: `Thank you for helping keep our community clean. You earned ${tokensEarned} CleanTokens!`,
    });

    setLocation("");
    setWasteType("");
    setSeverity("");
    setDescription("");
    setPhotos([]);
    setIsSubmitting(false);
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            if (data && data.display_name) {
              setLocation(data.display_name);
            } else {
              setLocation(`${latitude}, ${longitude}`);
            }
          } catch (err) {
            console.error("Error fetching address:", err);
            setLocation(`${latitude}, ${longitude}`);
          }
        },
        (error) => {
          console.error("Error getting location:", error);
          toast({
            title: "Location unavailable",
            description: "Please allow location access or enter your address manually.",
            variant: "destructive",
          });
        }
      );
    } else {
      toast({
        title: "Not supported",
        description: "Geolocation is not supported by this browser.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-eco-light dark:bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="text-4xl font-bold text-eco-dark mb-4">Report Waste Location</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Help us identify areas that need attention by reporting waste locations in your community.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Stats Sidebar */}
          <div className="space-y-6 animate-fade-in-up animate-delay-100">
            {/* Token Stats */}
            <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale">
              <CardHeader>
                <CardTitle className="text-eco-dark flex items-center">
                  <Award className="h-5 w-5 mr-2" />
                  Your Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-br from-primary/10 to-eco-secondary/10 rounded-lg">
                  <div className="text-3xl font-bold text-primary mb-1">{state.tokens.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total CleanTokens</div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-eco-light dark:bg-muted rounded-lg">
                    <span className="text-sm font-medium">Reports This Month</span>
                    <Badge className="bg-blue-100 text-blue-800">{reportsThisMonth}</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-eco-light dark:bg-muted rounded-lg">
                    <span className="text-sm font-medium">Success Rate</span>
                    <Badge className="bg-green-100 text-green-800">95%</Badge>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-eco-light dark:bg-muted rounded-lg">
                    <span className="text-sm font-medium">Tokens This Month</span>
                    <Badge className="bg-purple-100 text-purple-800">+{tokensEarnedThisMonth}</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pro Tips */}
            <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale">
              <CardHeader>
                <CardTitle className="text-eco-dark flex items-center">
                  <Zap className="h-5 w-5 mr-2" />
                  Pro Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-3">
                  <div className="p-3 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/40 dark:to-blue-900/30 rounded-lg border-l-4 border-blue-500">
                    <div className="font-medium text-sm mb-1 text-blue-800 dark:text-blue-300">📸 Photo Bonus</div>
                    <div className="text-xs text-blue-700 dark:text-blue-400">Add clear photos for +5 extra tokens</div>
                  </div>
                  <div className="p-3 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-950/40 dark:to-green-900/30 rounded-lg border-l-4 border-green-500">
                    <div className="font-medium text-sm mb-1 text-green-800 dark:text-green-300">📍 GPS Precision</div>
                    <div className="text-xs text-green-700 dark:text-green-400">Use location button for accuracy bonus</div>
                  </div>
                  <div className="p-3 bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950/40 dark:to-purple-900/30 rounded-lg border-l-4 border-purple-500">
                    <div className="font-medium text-sm mb-1 text-purple-800 dark:text-purple-300">🎯 Peak Hours</div>
                    <div className="text-xs text-purple-700 dark:text-purple-400">Report 9AM-5PM for faster verification</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-2 animate-fade-in-up animate-delay-200">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <AlertTriangle className="h-5 w-5 mr-2" />
                  Waste Report Form
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Location */}
                  <div className="space-y-2">
                    <Label htmlFor="location">Location *</Label>
                    <div className="flex space-x-2">
                      <Input
                        id="location"
                        placeholder="Enter address or coordinates"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        required
                        className="flex-1"
                      />
                      <Button type="button" variant="outline" onClick={getCurrentLocation} className="flex-shrink-0">
                        <MapPin className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs font-semibold text-muted-foreground">
                      Click the location icon to use your current GPS coordinates
                    </p>
                  </div>

                  {/* Waste Type */}
                  <div className="space-y-2">
                    <Label htmlFor="waste-type">Waste Type *</Label>
                    <Select value={wasteType} onValueChange={setWasteType} required>
                      <SelectTrigger>
                        <SelectValue placeholder="Select waste category" />
                      </SelectTrigger>
                      <SelectContent>
                        {WASTE_TYPE_OPTIONS.map((opt) => (
                          <SelectItem key={opt.label} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Severity Level */}
                  <div className="space-y-2">
                    <Label htmlFor="severity">Severity Level *</Label>
                    <Select value={severity} onValueChange={(v) => setSeverity(v as Severity)} required>
                      <SelectTrigger>
                        <SelectValue placeholder="How urgent is this?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low - Small amount, not urgent</SelectItem>
                        <SelectItem value="medium">Medium - Moderate amount, needs attention</SelectItem>
                        <SelectItem value="high">High - Large amount, urgent cleanup needed</SelectItem>
                        <SelectItem value="critical">Critical - Environmental hazard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Provide additional details about the waste location..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                    />
                  </div>

                  {/* Photo Upload */}
                  <div className="space-y-2">
                    <Label>Photo Evidence</Label>

                    <input
                      type="file"
                      id="photoInput"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => setPhotos(Array.from(e.target.files ?? []))}
                    />

                    <div
                      className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-colors"
                      onClick={() => document.getElementById("photoInput")?.click()}
                    >
                      <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
                      <p className="text-sm text-muted-foreground mb-2">
                        Drag and drop photos here, or click to browse
                      </p>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          document.getElementById("photoInput")?.click();
                        }}
                      >
                        <Camera className="h-4 w-4 mr-2" />
                        Add Photos
                      </Button>
                    </div>

                    {photos.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-1 animate-fade-in">
                        {photos.map((file, idx) => (
                          <Badge key={idx} variant="secondary" className="flex items-center gap-1 pr-1">
                            {file.name}
                            <button
                              type="button"
                              className="ml-1 rounded-full hover:bg-muted-foreground/20 p-0.5"
                              onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Photos help verify the report and earn you bonus tokens
                    </p>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    className="w-full bg-gradient-to-r from-primary to-eco-secondary hover:opacity-90"
                    disabled={isSubmitting || !location || !wasteType || !severity}
                  >
                    {isSubmitting ? (
                      "Submitting Report..."
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Submit Report
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Right Sidebar */}
          <div className="col-span-1 space-y-6 animate-fade-in-up animate-delay-300">
            {/* Steps */}
            <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale">
              <CardHeader>
                <CardTitle className="text-eco-dark flex items-center">♻️ Steps for Reporting Waste</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-3">
                  <div className="p-2 bg-green-50 dark:bg-green-950/30 text-black dark:text-green-100 rounded-lg border-l-4 border-green-500">
                    <span className="text-md font-medium">1️⃣ Click a Clear Photo 📸</span>
                    <p className="text-sm">Capture the waste site clearly along with the waste.</p>
                  </div>
                  <div className="p-2 bg-blue-50 dark:bg-blue-950/30 text-black dark:text-blue-100 rounded-lg border-l-4 border-blue-500">
                    <span className="text-md font-medium">2️⃣ Ensure Photo is Geotagged 🌍</span>
                    <p className="text-sm">Turn on GPS/location so the photo has location info.</p>
                  </div>
                  <div className="p-2 bg-purple-50 dark:bg-purple-950/30 text-black dark:text-purple-100 rounded-lg border-l-4 border-purple-500">
                    <span className="text-md font-medium">3️⃣ Enter Location Manually 🏠</span>
                    <p className="text-sm">Add address or coordinates if GPS is not available.</p>
                  </div>
                  <div className="p-2 bg-orange-50 dark:bg-orange-950/30 text-black dark:text-orange-100 rounded-lg border-l-4 border-orange-500">
                    <span className="text-md font-medium">4️⃣ Select Waste Type & Severity ⚠️</span>
                    <p className="text-sm">Choose the right category and urgency level.</p>
                  </div>
                  <div className="p-2 bg-yellow-50 dark:bg-yellow-950/30 text-black dark:text-yellow-100 rounded-lg border-l-4 border-yellow-500">
                    <span className="text-md font-medium">5️⃣ Submit Report ✅</span>
                    <p className="text-sm">Add a short description and submit to earn tokens.</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reporting Guidelines */}
            <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale">
              <CardHeader>
                <CardTitle className="text-eco-dark flex items-center">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  Guidelines
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-3">
                  {["Be specific about location", "Include clear photos", "Categorize accurately", "Public spaces only", "Avoid duplicates"].map(
                    (rule) => (
                      <div key={rule} className="flex items-start space-x-3 p-2 bg-eco-light dark:bg-muted rounded-lg">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-md font-semibold">{rule}</span>
                      </div>
                    )
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        <div className="w-full mt-6 animate-fade-in-up animate-delay-400">
          <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 w-full">
            <CardHeader>
              <CardTitle className="text-eco-dark flex items-center">
                <Clock className="h-5 w-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentReports.length === 0 ? (
                <p className="text-sm text-muted-foreground">No reports yet — be the first to report a location.</p>
              ) : (
                <div className="flex space-x-4 overflow-x-auto pb-2">
                  {recentReports.map((report) => (
                    <div
                      key={report.id}
                      className="p-3 bg-gradient-to-r from-eco-light to-primary/5 dark:from-muted dark:to-primary/10 rounded-lg border border-primary/20 min-w-[220px]"
                    >
                      <div className="font-medium text-sm mb-1">{report.location}</div>
                      <div className="text-xs text-muted-foreground mb-2">Reported {timeAgo(report.createdAt)}</div>
                      <Badge variant="outline" className="text-xs">
                        {severityLabel[report.severity]}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ReportWaste;
