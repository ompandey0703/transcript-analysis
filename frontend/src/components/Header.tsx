import { Database, Settings, Bell, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ThemeToggle } from "./ThemeToggle";

const Header = () => {
  return (
    <header className="bg-primary border-b border-border px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Database className="h-6 w-6 text-primary-foreground" />
        <h1 className="text-lg font-semibold text-primary-foreground">
          Smart Data Platform
        </h1>
      </div>
      
      <nav className="hidden md:flex items-center gap-6">
        <button className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
          Smart Data Query
        </button>
        <button className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
          Smart Data Visualizer
        </button>
        <button className="text-primary-foreground font-medium border-b-2 border-primary-foreground pb-1">
          Smart Data Analytics
        </button>
        <button className="text-primary-foreground/80 hover:text-primary-foreground transition-colors">
          Smart Machine Learning
        </button>
      </nav>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
          <Settings className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10">
          <Bell className="h-4 w-4" />
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="text-primary-foreground hover:bg-primary-foreground/10 gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">John Doe</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48 bg-popover">
            <DropdownMenuItem>Profile</DropdownMenuItem>
            <DropdownMenuItem>Settings</DropdownMenuItem>
            <DropdownMenuItem>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
};

export default Header;