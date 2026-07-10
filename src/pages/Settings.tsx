import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { User, Bell, MapPin, Camera, Download, Save, Lock, Eye, Award, Users, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  useAppState,
  updateProfile,
  setNotification,
  setPrivacy,
  exportDataBlob,
  resetAllData,
  getTotalReports,
  getLevel,
  getCommunityRank,
} from "@/lib/store";

const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const Settings = () => {
  const state = useAppState();
  const { toast } = useToast();
  const [editingField, setEditingField] = useState<null | { key: keyof typeof state.profile; label: string; multiline?: boolean }>(
    null
  );
  const [draftValue, setDraftValue] = useState("");

  const totalReports = getTotalReports(state);
  const { title } = getLevel(state.tokens);
  const communityRank = getCommunityRank(state.tokens);

  const openEditor = (key: keyof typeof state.profile, label: string, multiline = false) => {
    setDraftValue(state.profile[key]);
    setEditingField({ key, label, multiline });
  };

  const saveField = () => {
    if (!editingField) return;
    updateProfile({ [editingField.key]: draftValue });
    toast({ title: "Profile updated", description: `${editingField.label} has been saved.` });
    setEditingField(null);
  };

  const handleExportData = () => {
    const blob = exportDataBlob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cleancity-data.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast({ title: "Data exported", description: "Your CleanCity data has been downloaded as a JSON file." });
  };

  const handleResetData = () => {
    resetAllData();
    toast({ title: "Data reset", description: "All local CleanCity data has been reset to the demo defaults." });
  };

  return (
    <div className="min-h-screen bg-eco-light dark:bg-background py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12 animate-fade-in-up">
          <h1 className="text-4xl font-bold text-eco-dark mb-4">Account Settings</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Manage your profile, preferences, and privacy settings
          </p>
        </div>

        {/* Profile Overview */}
        <div className="grid lg:grid-cols-4 gap-8 mb-8">
          <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 animate-fade-in-up animate-delay-100">
            <CardContent className="p-6 text-center">
              <div className="relative mb-4">
                <Avatar className="w-20 h-20 mx-auto">
                  <AvatarImage src="/placeholder.svg" />
                  <AvatarFallback className="text-xl">{initials(state.profile.name || "CC")}</AvatarFallback>
                </Avatar>
                <Button size="sm" variant="outline" className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full p-0" disabled>
                  <Camera className="h-3 w-3" />
                </Button>
              </div>
              <h3 className="font-semibold text-lg mb-1">{state.profile.name}</h3>
              <p className="text-muted-foreground text-sm mb-3">{state.profile.email}</p>
              <Badge className="bg-green-100 text-green-800 mb-3">{title}</Badge>
              <div className="text-xs text-muted-foreground">Member since {state.profile.joinDate}</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale animate-fade-in-up animate-delay-150">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <div className="text-2xl font-bold text-primary mb-1">{totalReports}</div>
              <div className="text-sm text-muted-foreground">Total Reports</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale animate-fade-in-up animate-delay-200">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-eco-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="h-6 w-6 text-white" />
              </div>
              <div className="text-2xl font-bold text-primary mb-1">{state.tokens.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">CleanTokens</div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card hover:shadow-lg transition-all duration-300 hover-scale animate-fade-in-up animate-delay-300">
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-white" />
              </div>
              <div className="text-2xl font-bold text-primary mb-1">#{communityRank}</div>
              <div className="text-sm text-muted-foreground">Community Rank</div>
            </CardContent>
          </Card>
        </div>

        {/* Settings Tabs */}
        <Tabs defaultValue="profile" className="space-y-6 animate-fade-in-up animate-delay-200">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="profile" className="flex items-center">
              <User className="h-4 w-4 mr-2" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="privacy" className="flex items-center">
              <Eye className="h-4 w-4 mr-2" />
              Privacy & Data
            </TabsTrigger>
          </TabsList>

          {/* Profile */}
          <TabsContent value="profile" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <User className="h-5 w-5 mr-2" />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {(
                  [
                    { key: "name", label: "Full Name", description: "Your display name across the platform" },
                    { key: "email", label: "Email Address", description: "Primary contact email" },
                    { key: "phone", label: "Phone Number", description: "For account recovery and alerts" },
                    { key: "location", label: "Location", description: "Your general location for local content" },
                    { key: "bio", label: "Bio", description: "Tell others about your environmental mission", multiline: true },
                  ] as const
                ).map((field) => (
                  <button
                    key={field.key}
                    type="button"
                    onClick={() => openEditor(field.key, field.label, field.multiline)}
                    className="w-full flex items-center justify-between p-4 bg-eco-light dark:bg-muted rounded-lg text-left hover:bg-primary/10 transition-colors"
                  >
                    <div className="min-w-0 pr-4">
                      <div className="font-medium">{field.label}</div>
                      <div className="text-sm text-muted-foreground truncate">{field.description}</div>
                    </div>
                    <div className="text-sm font-mono text-muted-foreground truncate max-w-[45%]">
                      {state.profile[field.key] || "—"}
                    </div>
                  </button>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Notifications */}
          <TabsContent value="notifications" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Bell className="h-5 w-5 mr-2" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                {(
                  [
                    { key: "emailReports", label: "Email Reports", description: "Receive email notifications for report updates" },
                    { key: "pushNotifications", label: "Push Notifications", description: "Get instant notifications on your device" },
                    { key: "weeklyUpdates", label: "Weekly Updates", description: "Weekly summary of your environmental impact" },
                    { key: "communityEvents", label: "Community Events", description: "Notifications about local cleanup events" },
                    { key: "rewardAlerts", label: "Reward Alerts", description: "Get notified about new rewards and achievements" },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-lg hover:bg-eco-light dark:hover:bg-muted transition-colors">
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-sm text-muted-foreground">{item.description}</div>
                    </div>
                    <Switch
                      checked={state.notifications[item.key]}
                      onCheckedChange={(checked) => setNotification(item.key, checked)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy & Data */}
          <TabsContent value="privacy" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Eye className="h-5 w-5 mr-2" />
                  Privacy Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1">
                <div className="flex items-center justify-between p-4 rounded-lg hover:bg-eco-light dark:hover:bg-muted transition-colors">
                  <div>
                    <div className="font-medium">Profile Visibility</div>
                    <div className="text-sm text-muted-foreground">Who can see your profile information</div>
                  </div>
                  <Select
                    value={state.privacy.profileVisibility}
                    onValueChange={(v) => setPrivacy("profileVisibility", v as typeof state.privacy.profileVisibility)}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="friends">Friends</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(
                  [
                    { key: "showLocation", label: "Location Sharing", description: "Display your general location on your profile" },
                    { key: "showStats", label: "Statistics Visibility", description: "Display your environmental impact stats publicly" },
                    { key: "dataSharing", label: "Research Data Sharing", description: "Share anonymized data for environmental research" },
                  ] as const
                ).map((item) => (
                  <div key={item.key} className="flex items-center justify-between p-4 rounded-lg hover:bg-eco-light dark:hover:bg-muted transition-colors">
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-sm text-muted-foreground">{item.description}</div>
                    </div>
                    <Switch
                      checked={state.privacy[item.key] as boolean}
                      onCheckedChange={(checked) => setPrivacy(item.key, checked)}
                    />
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center text-eco-dark">
                  <Lock className="h-5 w-5 mr-2" />
                  Your Data
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-eco-light dark:bg-muted rounded-lg">
                  <div>
                    <div className="font-medium">Export Data</div>
                    <div className="text-sm text-muted-foreground">Download a JSON copy of everything stored locally</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={handleExportData}>
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>

                <div className="flex items-center justify-between p-4 bg-eco-light dark:bg-muted rounded-lg">
                  <div>
                    <div className="font-medium">Reset All Data</div>
                    <div className="text-sm text-muted-foreground">Clear local progress and restore the demo defaults</div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">
                        <RotateCcw className="h-4 w-4 mr-2" />
                        Reset
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Reset all CleanCity data?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This clears every report, collection, redemption, and preference stored in this browser and
                          restores the original demo data. This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleResetData}>Reset data</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>

                <p className="text-xs text-muted-foreground pt-2">
                  All CleanCity data lives only in this browser's local storage — nothing is sent to a server.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit profile field dialog */}
      <Dialog open={editingField !== null} onOpenChange={(open) => !open && setEditingField(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit {editingField?.label}</DialogTitle>
            <DialogDescription>Update this and save to apply it across your profile.</DialogDescription>
          </DialogHeader>
          {editingField?.multiline ? (
            <Textarea value={draftValue} onChange={(e) => setDraftValue(e.target.value)} rows={4} autoFocus />
          ) : (
            <Input value={draftValue} onChange={(e) => setDraftValue(e.target.value)} autoFocus />
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingField(null)}>
              Cancel
            </Button>
            <Button onClick={saveField} className="bg-gradient-to-r from-primary to-eco-secondary hover:opacity-90">
              <Save className="h-4 w-4 mr-2" />
              Save changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings;
