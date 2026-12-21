import type { Clan } from "#/api/clans";
import "./ClanHeading.css";

export const ClanHeading = ({ clan }: { clan: Clan }) => {
  return (
    <div className="profile heading">
      <div className="ui container user-profile">
        <div className="ui grid">
          <div className="ten wide column" id="user-info">
            <div className="flex">
              {clan.icon && <img src={clan.icon} alt="" className="user avatar" />}
              <div className="top-side">
                <div className="username">
                  {clan.tag && `[${clan.tag}]`}
                  <h1>{clan.name}</h1>
                </div>
                <div className="flex">
                  <div className="flex2">{clan.description}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
