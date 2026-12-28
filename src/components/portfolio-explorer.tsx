"use client";

import {useEffect, useState} from "react";
import portfolio from "@/lib/portfolio/portfolio.json";
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs";

export function PortfolioExplorer() {
  const [activeTopic, setActiveTopic] = useState("arbeitsmedizin");

  useEffect(() => {
    function selectTopicFromHash() {
      const topicId = window.location.hash.slice(1);
      if (portfolio.some((topic) => topic.id === topicId)) {
        setActiveTopic(topicId);
      }
    }

    selectTopicFromHash();
    window.addEventListener("hashchange", selectTopicFromHash);
    return () => window.removeEventListener("hashchange", selectTopicFromHash);
  }, []);

  return (
    <Tabs
      value={activeTopic}
      onValueChange={(value) => {
        if (
          typeof value === "string" &&
          portfolio.some((topic) => topic.id === value)
        ) {
          setActiveTopic(value);
        }
      }}
    >
      <TabsList className="h-auto w-full flex-wrap justify-start gap-2 rounded-none bg-transparent p-0">
        {portfolio.map((topic) => (
          <TabsTrigger
            key={topic.id}
            value={topic.id}
            className="h-10 flex-none rounded-full border border-border bg-background px-4 text-foreground/80 data-active:border-primary data-active:bg-primary data-active:text-primary-foreground cursor-pointer hover:border-primary hover:border-bs-accent-foreground"
          >
            {topic.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {portfolio.map((topic) => (
        <TabsContent key={topic.id} value={topic.id} className="mt-8">
          <div className="mb-8 max-w-3xl">
            <h2 className="font-heading text-2xl font-bold text-dark">
              {topic.title}
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              {topic.description}
            </p>
          </div>
          <div className="grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {topic.cards.map((card) => (
              <Card
                key={card.title}
                className="h-full [--card-spacing:--spacing(6)] shadow-card"
              >
                <CardHeader>
                  <CardTitle className="text-lg font-semibold text-dark">
                    <h3>{card.title}</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 space-y-3">
                  {card.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph}
                      className="leading-relaxed text-muted-foreground"
                    >
                      {paragraph}
                    </p>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
