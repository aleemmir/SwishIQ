import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./sidebar.tsx"

type Game = 'quiz' | 'guess' | null;

export function AppSidebar({ activeGame, setActiveGame }: { activeGame: Game, setActiveGame: (game: Game) => void; }) {

    // variant = sidebar, floating, inset
    // collapsible = offcanvas, icon, none
    return (
        <Sidebar>
            <SidebarContent>
                <SidebarGroup>
                <SidebarGroupLabel>Daily NBA</SidebarGroupLabel>
                <SidebarGroupContent>
                    <SidebarMenu>

                        <SidebarMenuItem>
                            <SidebarMenuButton onClick={() => setActiveGame(null)}>
                                Home
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                isActive={activeGame === 'quiz'}
                                onClick={() => setActiveGame('quiz')}
                            >
                                Quiz
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                isActive={activeGame === 'guess'}
                                onClick={() => setActiveGame('guess')}
                            >
                                Guessing Game
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                    </SidebarMenu>
                </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}