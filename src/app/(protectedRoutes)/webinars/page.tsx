import { onAuthenticateUser } from '@/actions/auth';
import { getWebinarByPresenterId } from '@/actions/webinar';
import PageHeader from '@/components/ReusableComponents/PageHeader';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  UserRound,
  WebcamIcon,
  Layers,
  AlertTriangle,
  Phone,
} from 'lucide-react';
import { redirect } from 'next/navigation';
import React from 'react';
import WebinarCard from './_components/WebinarCard';
import ReplaySyncButton from './_components/ReplaySyncButton';
import EmptyState from '@/components/ReusableComponents/EmptyState';
import { Webinar, WebinarStatusEnum } from '@prisma/client';
import { getProductsByOwnerId } from '@/actions/product';
import { ClientProduct } from '@/lib/type';
import { getAllAssistants } from '@/actions/vapi';

type Props = {
  searchParams: Promise<{
    webinarStatus: string;
  }>;
};

const page = async ({ searchParams }: Props) => {
  const { webinarStatus } = await searchParams;
  const checkUser = await onAuthenticateUser();
  if (!checkUser) {
    redirect('/');
  }

  if (!checkUser?.user) {
    redirect('/sign-in');
  }

  const serverWebinars = await getWebinarByPresenterId(
    checkUser?.user?.id ?? '',
    webinarStatus as WebinarStatusEnum,
  );

  const filterWebinars = (webinars: Webinar[], type: 'upcoming' | 'ended') => {
    const currentTime = new Date();
    return webinars?.filter((webinar) => {
      const webinarTime = new Date(webinar.startTime);

      if (type === 'upcoming') {
        return webinarTime > currentTime;
      } else {
        return (
          webinarTime < currentTime &&
          (webinar.webinarStatus === WebinarStatusEnum.ENDED ||
            webinar.webinarStatus === WebinarStatusEnum.CANCELLED)
        );
      }
    });
  };

  const sortWebinars = (
    webinars: Webinar[],
    type: 'all' | 'upcoming' | 'ended',
  ) => {
    if (!webinars || webinars.length === 0) return webinars;

    return webinars.sort((a, b) => {
      const timeA = new Date(a.startTime).getTime();
      const timeB = new Date(b.startTime).getTime();
      const currentTime = new Date().getTime();

      const aIsOverdue =
        timeA < currentTime &&
        a.webinarStatus !== WebinarStatusEnum.ENDED &&
        a.webinarStatus !== WebinarStatusEnum.CANCELLED;
      const bIsOverdue =
        timeB < currentTime &&
        b.webinarStatus !== WebinarStatusEnum.ENDED &&
        b.webinarStatus !== WebinarStatusEnum.CANCELLED;

      if (aIsOverdue && !bIsOverdue) return -1;
      if (!aIsOverdue && bIsOverdue) return 1;

      if (aIsOverdue && bIsOverdue) {
        return timeA - timeB;
      }

      switch (type) {
        case 'upcoming':
          return timeA - timeB;

        case 'ended':
          return timeB - timeA;

        case 'all':
          const aIsUpcoming = timeA > currentTime;
          const bIsUpcoming = timeB > currentTime;

          if (aIsUpcoming && !bIsUpcoming) return -1;
          if (!aIsUpcoming && bIsUpcoming) return 1;

          if (aIsUpcoming && bIsUpcoming) {
            return timeA - timeB;
          } else {
            return timeB - timeA;
          }

        default:
          return 0;
      }
    });
  };

  const upcomingWebinars = sortWebinars(
    filterWebinars(serverWebinars, 'upcoming'),
    'upcoming',
  );
  const endedWebinars = sortWebinars(
    filterWebinars(serverWebinars, 'ended'),
    'ended',
  );
  // Replays = ended webinars that have (or should have) a recording.
  const replayWebinars = endedWebinars;
  const webinars = sortWebinars(serverWebinars, 'all');

  const products = await getProductsByOwnerId(checkUser.user?.id);

  const productsForClient: ClientProduct[] = products.map((product) => ({
    ...product,
    price: Number(product.price),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  }));

  const allAgents = await getAllAssistants();

  return (
    <Tabs defaultValue="all" className="w-full flex flex-col gap-8">
      <PageHeader
        leftIcon={<UserRound className="w-3 h-3" />}
        mainIcon={<WebcamIcon className="w-12 h-12" />}
        rightIcon={<Layers className="w-4 h-4" />}
        heading="ALL Your Webinars"
        placeholder="Search Option..."
      >
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4 py-4 text-sm">
          <div className="flex items-center gap-1 text-blue-600">
            <Phone className="w-4 h-4 mr-1" />
            <span className="font-semibold">
              {checkUser.user?.bookACallWebinarsLimit || 0}
            </span>
            <span>Book-a-Call Webinar creation left</span>
          </div>
          <div className="w-px h-4 bg-gray-300 hidden sm:block"></div>
          <div className="flex items-center gap-1 text-orange-600">
            <AlertTriangle className="w-4 h-4 mr-1" />
            <span className="text-xs ">
              Sorry, Salespaddi have limited VAPI credits
            </span>
          </div>
        </div>
        <TabsList className="bg-transparent space-x-2 flex justify-evenly">
          <TabsTrigger
            value="all"
            className="bg-secondary opcaity-50 data-[state=active]:opacity-100 px-4 py-3"
          >
            All
          </TabsTrigger>
          <TabsTrigger value="upcoming" className="bg-secondary px-6 py-4">
            Upcoming
          </TabsTrigger>
          <TabsTrigger value="ended" className="bg-secondary px-6 py-4">
            Ended
          </TabsTrigger>
          <TabsTrigger value="replays" className="bg-secondary px-6 py-4">
            Replays
          </TabsTrigger>
        </TabsList>
      </PageHeader>

      <TabsContent
        value="all"
        className="w-full grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10"
      >
        {webinars?.length > 0 ? (
          webinars.map((webinar: Webinar, index: number) => (
            <WebinarCard
              key={index}
              webinar={webinar}
              webinarStatus={
                webinar.startTime < new Date() &&
                webinar.webinarStatus !== WebinarStatusEnum.ENDED &&
                webinar.webinarStatus !== WebinarStatusEnum.CANCELLED
                  ? 2
                  : webinar.startTime > new Date()
                  ? 1
                  : 0
              }
              products={productsForClient}
              assistants={allAgents?.data || []}
            />
          ))
        ) : (
          <EmptyState
            icon={<WebcamIcon className="h-6 w-6" />}
            title="No webinars yet"
            description="Create your first webinar from the + Webinar button above. It will show up here once it's scheduled."
          />
        )}
      </TabsContent>

      <TabsContent
        value="upcoming"
        className="w-full grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4  gap-x-6 gap-y-10"
      >
        {upcomingWebinars?.length > 0 ? (
          upcomingWebinars.map((webinar: Webinar) => (
            <WebinarCard
              key={webinar.id}
              webinar={webinar}
              webinarStatus={1}
              products={productsForClient}
              assistants={allAgents?.data || []}
            />
          ))
        ) : (
          <EmptyState
            icon={<WebcamIcon className="h-6 w-6" />}
            title="No upcoming webinars"
            description="Schedule a webinar and it will appear here until it starts."
          />
        )}
      </TabsContent>

      <TabsContent
        value="ended"
        className="w-full grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10"
      >
        {endedWebinars?.length > 0 ? (
          endedWebinars.map((webinar: Webinar) => (
            <WebinarCard
              key={webinar.id}
              webinar={webinar}
              webinarStatus={0}
              products={productsForClient}
              assistants={allAgents?.data || []}
            />
          ))
        ) : (
          <EmptyState
            icon={<Layers className="h-6 w-6" />}
            title="No ended webinars"
            description="Webinars you've finished hosting will be listed here."
          />
        )}
      </TabsContent>

      <TabsContent value="replays" className="w-full flex flex-col gap-6">
        {replayWebinars?.length > 0 ? (
          <div className="w-full grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-4 gap-x-6 gap-y-10">
            {replayWebinars.map((webinar: Webinar) => (
              <div key={webinar.id} className="flex flex-col gap-3">
                <WebinarCard
                  webinar={webinar}
                  webinarStatus={0}
                  products={productsForClient}
                  assistants={allAgents?.data || []}
                />
                <div className="flex items-center justify-between gap-2 px-1">
                  {webinar.recordingUrl ? (
                    <a
                      href={`/live-webinar/${webinar.id}`}
                      className="text-sm font-semibold text-sage hover:underline"
                    >
                      ▶ Watch Replay
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Recording not synced yet
                    </span>
                  )}
                  <ReplaySyncButton webinarId={webinar.id} />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Layers className="h-6 w-6" />}
            title="No replays yet"
            description="End a webinar and its recording will appear here as a replay."
          />
        )}
      </TabsContent>
    </Tabs>
  );
};

export default page;
