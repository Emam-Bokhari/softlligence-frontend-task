"use client";

import React, { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MOCK_PLANS } from "@/lib/mock-data";
import { ISubscriptionPlan, PLAN_DURATION } from "@/types";
import { Edit, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function AdminPlansPage() {
  const [plans, setPlans] = useState<ISubscriptionPlan[]>(MOCK_PLANS);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<ISubscriptionPlan | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(29);
  const [duration, setDuration] = useState<PLAN_DURATION>(PLAN_DURATION.MONTHLY);
  const [maxUsers, setMaxUsers] = useState(15);
  const [maxProjects, setMaxProjects] = useState(20);
  const [canUpdateProgress, setCanUpdateProgress] = useState(true);

  const resetForm = () => {
    setName("");
    setDescription("");
    setPrice(29);
    setDuration(PLAN_DURATION.MONTHLY);
    setMaxUsers(15);
    setMaxProjects(20);
    setCanUpdateProgress(true);
    setEditingPlan(null);
  };

  const handleOpenEdit = (plan: ISubscriptionPlan) => {
    setEditingPlan(plan);
    setName(plan.name);
    setDescription(plan.description);
    setPrice(plan.price);
    setDuration(plan.duration);
    setMaxUsers(plan.features.maxUsers);
    setMaxProjects(plan.features.maxProjects);
    setCanUpdateProgress(plan.features.canUpdateProgress);
    setCreateModalOpen(true);
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error("Please provide a plan name");
      return;
    }

    if (editingPlan) {
      setPlans((prev) =>
        prev.map((p) =>
          p._id === editingPlan._id
            ? {
                ...p,
                name,
                description,
                price: Number(price),
                duration,
                features: {
                  maxUsers: Number(maxUsers),
                  maxProjects: Number(maxProjects),
                  canUpdateProgress,
                },
              }
            : p
        )
      );
      toast.success("Subscription plan updated successfully");
    } else {
      const newPlan: ISubscriptionPlan = {
        _id: `plan-${Date.now()}`,
        name,
        description,
        price: Number(price),
        duration,
        features: {
          maxUsers: Number(maxUsers),
          maxProjects: Number(maxProjects),
          canUpdateProgress,
        },
        isActive: true,
      };
      setPlans((prev) => [...prev, newPlan]);
      toast.success("New subscription plan created");
    }

    setCreateModalOpen(false);
    resetForm();
  };

  const handleToggleFeature = (
    planId: string,
    featureKey: "canUpdateProgress" | "isActive"
  ) => {
    setPlans((prev) =>
      prev.map((p) => {
        if (p._id === planId) {
          if (featureKey === "canUpdateProgress") {
            const nextVal = !p.features.canUpdateProgress;
            toast.info(`Toggled 'canUpdateProgress' to ${nextVal}`);
            return {
              ...p,
              features: { ...p.features, canUpdateProgress: nextVal },
            };
          } else {
            const nextVal = !p.isActive;
            toast.info(`Toggled 'isActive' to ${nextVal}`);
            return { ...p, isActive: nextVal };
          }
        }
        return p;
      })
    );
  };

  const handleDeletePlan = (id: string) => {
    setPlans((prev) => prev.filter((p) => p._id !== id));
    toast.success("Plan removed successfully");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subscription Plans"
        description="Configure subscription tiers, feature toggles, user/project limits, and pricing."
      >
        <Button
          onClick={() => {
            resetForm();
            setCreateModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Create New Plan
        </Button>
      </PageHeader>

      {/* Plan Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((plan) => (
          <Card
            key={plan._id}
            className={`border-slate-200 relative flex flex-col justify-between ${
              !plan.isActive ? "opacity-60 bg-slate-50" : "bg-white"
            }`}
          >
            <div>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold text-slate-900">
                    {plan.name}
                  </CardTitle>
                  <span
                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      plan.isActive
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {plan.isActive ? "Active" : "Archived"}
                  </span>
                </div>
                <CardDescription className="text-xs text-slate-500 mt-1">
                  {plan.description}
                </CardDescription>
                <div className="mt-3 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900">
                    ${plan.price}
                  </span>
                  <span className="text-xs text-slate-500">/{plan.duration}</span>
                </div>
              </CardHeader>

              <CardContent className="space-y-3 pt-2 text-xs">
                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Max Team Members:</span>
                    <span className="font-bold text-slate-900">
                      {plan.features.maxUsers} Users
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Max Projects:</span>
                    <span className="font-bold text-slate-900">
                      {plan.features.maxProjects} Projects
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-700">
                    <span>Can Update Progress:</span>
                    <span
                      className={`font-semibold ${
                        plan.features.canUpdateProgress
                          ? "text-emerald-600"
                          : "text-rose-500"
                      }`}
                    >
                      {plan.features.canUpdateProgress ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>

                {/* Feature Toggles (Admin feature) */}
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    Quick Feature Toggles
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Allow Progress Update</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleFeature(plan._id, "canUpdateProgress")}
                      className="h-6 px-2 text-xs text-indigo-600"
                    >
                      Toggle ({plan.features.canUpdateProgress ? "ON" : "OFF"})
                    </Button>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Plan Status</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleToggleFeature(plan._id, "isActive")}
                      className="h-6 px-2 text-xs text-indigo-600"
                    >
                      Toggle ({plan.isActive ? "Active" : "Archived"})
                    </Button>
                  </div>
                </div>
              </CardContent>
            </div>

            {/* Bottom Actions */}
            <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenEdit(plan)}
                className="text-xs h-8"
              >
                <Edit className="w-3.5 h-3.5 mr-1" /> Edit Plan
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDeletePlan(plan._id)}
                className="text-xs h-8 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" /> Delete
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Create / Edit Plan Modal */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingPlan ? "Edit Subscription Plan" : "Create Subscription Plan"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Define the price, limits, and progress update capabilities for this plan.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSavePlan} className="space-y-3.5 py-2">
            <div className="space-y-1">
              <Label className="text-xs font-semibold">Plan Name</Label>
              <Input
                placeholder="e.g. Enterprise Tier"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs"
                required
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Description</Label>
              <Input
                placeholder="Brief summary of who this plan is for..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Price (USD)</Label>
                <Input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Billing Duration</Label>
                <Select
                  value={duration}
                  onValueChange={(val) => setDuration(val as PLAN_DURATION)}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PLAN_DURATION.MONTHLY}>Monthly</SelectItem>
                    <SelectItem value={PLAN_DURATION.YEARLY}>Yearly</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Max Users Quota</Label>
                <Input
                  type="number"
                  min="1"
                  value={maxUsers}
                  onChange={(e) => setMaxUsers(Number(e.target.value))}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-xs font-semibold">Max Projects Quota</Label>
                <Input
                  type="number"
                  min="1"
                  value={maxProjects}
                  onChange={(e) => setMaxProjects(Number(e.target.value))}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-2">
              <Checkbox
                id="canUpdateProgress"
                checked={canUpdateProgress}
                onCheckedChange={(checked) => setCanUpdateProgress(Boolean(checked))}
              />
              <Label htmlFor="canUpdateProgress" className="text-xs font-medium cursor-pointer">
                Allow members & tenants to update project progress
              </Label>
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                {editingPlan ? "Update Plan" : "Create Plan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
